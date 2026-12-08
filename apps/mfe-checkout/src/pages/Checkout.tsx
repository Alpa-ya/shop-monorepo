import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Cart } from '@shop/contracts';
import { formatMoney, loadCart, placeOrder } from '@shop/web-kit';

const EMPTY_FORM = { name: '', email: '', line1: '', city: '', postalCode: '', country: '' };

export default function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCart()
      .then(setCart)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const field = (key: keyof typeof EMPTY_FORM, label: string, type = 'text') => (
    <label className="field">
      {label}
      <input
        type={type}
        required
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  );

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const order = await placeOrder({
        customer: { name: form.name, email: form.email },
        address: {
          line1: form.line1,
          city: form.city,
          postalCode: form.postalCode,
          country: form.country,
        },
      });
      navigate(`/order/${order.id}`);
    } catch (err) {
      setError((err as Error).message);
      setSubmitting(false);
    }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (!cart || cart.items.length === 0) {
    return (
      <>
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link className="btn" to="/products">
          Continue shopping
        </Link>
      </>
    );
  }

  return (
    <>
      <h1>Checkout</h1>
      <div className="checkout">
        <form onSubmit={onSubmit}>
          <h2>Your details</h2>
          {field('name', 'Full name')}
          {field('email', 'Email', 'email')}
          <h2>Shipping address</h2>
          {field('line1', 'Address')}
          {field('city', 'City')}
          {field('postalCode', 'Postal code')}
          {field('country', 'Country')}
          <p className="muted">Demo store: no payment is taken.</p>
          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </form>

        <aside className="summary-box">
          <h2>Order summary</h2>
          <ul>
            {cart.items.map((item) => (
              <li key={item.productId}>
                {item.quantity} × {item.name} <span>{formatMoney(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <p>
            Total: <strong>{formatMoney(cart.subtotal)}</strong>
          </p>
        </aside>
      </div>
    </>
  );
}
