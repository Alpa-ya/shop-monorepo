import { Link } from 'react-router-dom';
import { catalogApi, useAsync } from '@shop/web-kit';
import ProductGrid from '../components/ProductGrid';

export default function Home() {
  const featured = useAsync(() => catalogApi.listProducts({ limit: 4 }), []);
  const categories = useAsync(() => catalogApi.listCategories(), []);

  return (
    <>
      <section className="hero">
        <h1>Welcome to the Shop</h1>
        <p>A small demo store built with micro frontends and microservices.</p>
        <Link className="btn" to="/products">
          Browse all products
        </Link>
      </section>

      <div className="chips">
        {categories.data
          ?.filter((c) => !c.parentId)
          .map((c) => (
            <Link key={c.id} className="chip" to={`/products?category=${c.slug}`}>
              {c.name}
            </Link>
          ))}
      </div>

      <h2>Featured</h2>
      <ProductGrid state={featured} />
    </>
  );
}
