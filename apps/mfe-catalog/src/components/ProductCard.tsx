import { Link } from 'react-router-dom';
import type { Product } from '@shop/contracts';
import { formatMoney } from '@shop/web-kit';

export function ProductImage({ product }: { product: Product }) {
  return product.imageUrl ? (
    <img className="product-img" src={product.imageUrl} alt={product.name} loading="lazy" />
  ) : (
    <div className="product-img placeholder" aria-hidden="true">
      {product.name.charAt(0)}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link to={`/products/${product.slug}`} className="card">
      <ProductImage product={product} />
      <div className="card-body">
        <h3>{product.name}</h3>
        <p className="price">{formatMoney(product.price)}</p>
      </div>
    </Link>
  );
}
