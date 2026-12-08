import type { Product } from '@shop/contracts';
import type { AsyncState } from '@shop/web-kit';
import ProductCard from './ProductCard';

export default function ProductGrid({ state }: { state: AsyncState<{ items: Product[] }> }) {
  if (state.loading) return <p className="muted">Loading products…</p>;
  if (state.error) return <p className="error">Could not load products: {state.error}</p>;
  if (!state.data || state.data.items.length === 0) return <p className="muted">No products found.</p>;
  return (
    <div className="grid">
      {state.data.items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
