/**
 * Converts commercetools Sunrise sample data into this project's catalog.json.
 *
 *   git clone https://github.com/commercetools/commercetools-sunrise-data ../commercetools-sunrise-data
 *   npm run seed:sunrise -- --src ../commercetools-sunrise-data/data
 *
 * Options: --src <dir>  --limit <n, default 12>  --lang <default en>  --out <file>  --debug
 *
 * It scans every .json file under --src and recognises records by shape (not by file name):
 *   product  = has masterVariant (or masterData.current.masterVariant)
 *   category = has localized name + slug and no masterVariant
 * It accepts a single object, an array, or { results: [...] }.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
}

const src = arg('src');
const limit = Number(arg('limit', '12'));
const lang = arg('lang', 'en')!;
const out = resolve(arg('out', 'services/catalog-service/data/catalog.json')!);
const debug = process.argv.includes('--debug');

if (!src) {
  console.error('Missing --src <path to commercetools-sunrise-data/data>');
  process.exit(1);
}

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (entry.endsWith('.json')) yield full;
  }
}

function records(file: string): Json[] {
  let json: Json;
  try {
    json = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
  if (Array.isArray(json)) return json;
  if (Array.isArray(json?.results)) return json.results;
  return json && typeof json === 'object' ? [json] : [];
}

/** Localized string ({ en: "..." }) or plain string -> string. */
function text(value: Json): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    return value[lang] ?? value.en ?? (Object.values(value)[0] as string) ?? '';
  }
  return '';
}

const refKey = (ref: Json): string | undefined => ref?.key ?? ref?.id;

const rawCategories: Json[] = [];
const rawProducts: Json[] = [];
let files = 0;

for (const file of walk(resolve(src))) {
  files += 1;
  for (const r of records(file)) {
    if (!r || typeof r !== 'object') continue;
    const draft = r.masterData?.current ?? r;
    if (draft.masterVariant) rawProducts.push({ key: r.key ?? r.id, draft });
    else if (typeof r.name === 'object' && r.slug && (r.key || r.id)) rawCategories.push(r);
  }
}

if (debug) console.log(`Scanned ${files} files: ${rawProducts.length} products, ${rawCategories.length} categories`);

const categoryById = new Map<string, { id: string; slug: string; name: string; parentId?: string }>();
for (const c of rawCategories) {
  const id = refKey(c)!;
  categoryById.set(id, {
    id,
    slug: text(c.slug) || id,
    name: text(c.name) || id,
    ...(refKey(c.parent) ? { parentId: refKey(c.parent) } : {}),
  });
}

const products: Json[] = [];
const seen = new Set<string>();
for (const { key, draft } of rawProducts) {
  if (products.length >= limit) break;
  const mv = draft.masterVariant;
  const price = mv?.prices?.[0]?.value;
  const imageUrl: string = mv?.images?.[0]?.url ?? '';
  const name = text(draft.name);
  const id: string = key ?? mv?.sku ?? text(draft.slug);
  if (!price?.centAmount || !name || !id || seen.has(id)) continue; // skip incomplete products
  seen.add(id);
  products.push({
    id,
    sku: mv.sku ?? id,
    slug: text(draft.slug) || id,
    name,
    description: text(draft.description),
    categoryIds: (draft.categories ?? []).map(refKey).filter((k: string) => categoryById.has(k)),
    price: { amountCents: price.centAmount, currency: price.currencyCode },
    imageUrl,
  });
}

// Keep only categories used by the chosen products, plus their ancestors.
const keep = new Set<string>();
for (const p of products) {
  for (let id: string | undefined = p.categoryIds[0]; id && !keep.has(id); ) {
    keep.add(id);
    id = categoryById.get(id)?.parentId;
  }
  p.categoryIds.forEach((id: string) => keep.add(id));
}
const categories = [...categoryById.values()].filter((c) => keep.has(c.id));

if (products.length === 0) {
  console.error(
    `No usable products found in ${src}. Re-run with --debug to see what was detected, ` +
      'or check that --src points at the folder containing the product JSON files.',
  );
  process.exit(1);
}

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ categories, products }, null, 2));
console.log(`Wrote ${products.length} products and ${categories.length} categories to ${out}`);
if (products.some((p) => !p.imageUrl)) console.log('Note: some products have no image; the UI shows a placeholder.');
