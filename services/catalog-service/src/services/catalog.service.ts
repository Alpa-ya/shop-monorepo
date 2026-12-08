import type { Category, Paged, Product } from '@shop/contracts';
import type { CatalogDao } from '../repositories';
import { NotFoundError } from '../utils/errors';

export interface CatalogServiceConfig {
  catalogDao: CatalogDao;
}

export interface ProductQuery {
  category?: string;
  q?: string;
  limit: number;
  offset: number;
}

export class CatalogService {
  private readonly catalogDao: CatalogDao;

  constructor(config: CatalogServiceConfig) {
    this.catalogDao = config.catalogDao;
  }

  public listCategories(): Category[] {
    return this.catalogDao.findCategories();
  }

  public listProducts(query: ProductQuery): Paged<Product> {
    const { category, q, limit, offset } = query;
    let items = this.catalogDao.findProducts();

    if (category) {
      const root = this.listCategories().find((c) => c.slug === category || c.id === category);
      const ids = root ? this.withDescendants(root.id) : new Set<string>();
      items = items.filter((p) => p.categoryIds.some((id) => ids.has(id)));
    }

    if (q) {
      const needle = q.toLowerCase();
      items = items.filter(
        (p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle),
      );
    }

    return { items: items.slice(offset, offset + limit), total: items.length, limit, offset };
  }

  public getProduct(idOrSlug: string): Product {
    const product = this.catalogDao
      .findProducts()
      .find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (!product) throw new NotFoundError(`Product "${idOrSlug}" not found`);
    return product;
  }

  /** A category plus all of its sub-categories, so "Accessories" also lists "Bags". */
  private withDescendants(rootId: string): Set<string> {
    const categories = this.listCategories();
    const ids = new Set<string>([rootId]);
    let added = true;
    while (added) {
      added = false;
      for (const c of categories) {
        if (c.parentId && ids.has(c.parentId) && !ids.has(c.id)) {
          ids.add(c.id);
          added = true;
        }
      }
    }
    return ids;
  }
}
