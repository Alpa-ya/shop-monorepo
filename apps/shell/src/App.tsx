import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Header from './Header';
import RemoteBoundary from './RemoteBoundary';

// The shell owns the URLs; each page component is loaded from a remote at runtime.
const Home = lazy(() => import('catalog/Home'));
const Catalogue = lazy(() => import('catalog/Catalogue'));
const ProductDetail = lazy(() => import('catalog/ProductDetail'));
const Cart = lazy(() => import('checkout/Cart'));
const Checkout = lazy(() => import('checkout/Checkout'));
const OrderConfirmation = lazy(() => import('checkout/OrderConfirmation'));

export default function App() {
  return (
    <BrowserRouter>
      <Header />
      <main className="container">
        <RemoteBoundary>
          <Suspense fallback={<p className="muted">Loading…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Catalogue />} />
              <Route path="/products/:slug" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order/:orderId" element={<OrderConfirmation />} />
              <Route path="*" element={<p>Page not found.</p>} />
            </Routes>
          </Suspense>
        </RemoteBoundary>
      </main>
    </BrowserRouter>
  );
}
