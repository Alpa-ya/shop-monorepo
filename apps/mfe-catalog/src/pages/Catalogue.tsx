import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogApi, useAsync } from '@shop/web-kit';
import ProductGrid from '../components/ProductGrid';

export default function Catalogue() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const q = params.get('q') ?? '';
  const [draft, setDraft] = useState(q);

  const categories = useAsync(() => catalogApi.listCategories(), []);
  const products = useAsync(() => catalogApi.listProducts({ category, q, limit: 24 }), [category, q]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next);
  };

  return (
    <>
      <h1>Catalogue</h1>

      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: draft.trim() });
        }}
      >
        <input
          type="search"
          placeholder="Search products"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button className="btn" type="submit">
          Search
        </button>
      </form>

      <div className="chips">
        <button className={category ? 'chip' : 'chip active'} onClick={() => update({ category: '' })}>
          All
        </button>
        {categories.data?.map((c) => (
          <button
            key={c.id}
            className={category === c.slug ? 'chip active' : 'chip'}
            onClick={() => update({ category: c.slug })}
          >
            {c.name}
          </button>
        ))}
      </div>

      <ProductGrid state={products} />
    </>
  );
}
