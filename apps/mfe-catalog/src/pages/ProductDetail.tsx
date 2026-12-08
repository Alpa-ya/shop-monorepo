import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addToCart, catalogApi, formatMoney, useAsync } from '@shop/web-kit';
import { ProductImage } from '../components/ProductCard';

export default function ProductDetail() {
  const { slug = '' } = useParams();
  const product = useAsync(() => catalogApi.getProduct(slug), [slug]);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  if (product.loading) return <p className="muted">Loading…</p>;
  if (product.error || !product.data) {
    return (
      <>
        <p className="error">{product.error ?? 'Product not found'}</p>
        <Link to="/products">Back to catalogue</Link>
      </>
    );
  }
  const p = product.data;

  const onAdd = async () => {
    setAdding(true);
    setAdded(false);
    setError('');
    try {
      await addToCart(p.id, quantity);
      setAdded(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="detail">
      <ProductImage product={p} />
      <div>
        <Link to="/products" className="muted">
          ← Back to catalogue
        </Link>
        <h1>{p.name}</h1>
        <p className="price large">{formatMoney(p.price)}</p>
        <p>{p.description}</p>
        <p className="muted">SKU: {p.sku}</p>

        <div className="row">
          <label>
            Qty{' '}
            <input
              type="number"
              min={1}
              max={99}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
            />
          </label>
          <button className="btn" onClick={onAdd} disabled={adding}>
            {adding ? 'Adding…' : 'Add to cart'}
          </button>
        </div>

        {added && (
          <p className="success">
            Added to cart. <Link to="/cart">View cart</Link>
          </p>
        )}
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
