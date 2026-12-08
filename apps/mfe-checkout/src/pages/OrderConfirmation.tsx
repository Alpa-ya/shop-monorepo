import { Link, useParams } from 'react-router-dom';
import { formatMoney, orderApi, useAsync } from '@shop/web-kit';

export default function OrderConfirmation() {
  const { orderId = '' } = useParams();
  const order = useAsync(() => orderApi.get(orderId), [orderId]);

  if (order.loading) return <p className="muted">Loading order…</p>;
  if (order.error || !order.data) {
    return <p className="error">{order.error ?? 'Order not found'}</p>;
  }
  const o = order.data;

  return (
    <>
      <h1>Thank you, {o.customer.name}!</h1>
      <p className="success">Order #{o.id.slice(0, 8)} is confirmed.</p>
      <p className="muted">
        Shipping to {o.address.line1}, {o.address.postalCode} {o.address.city}, {o.address.country}
      </p>
      <ul className="plain">
        {o.items.map((item) => (
          <li key={item.productId}>
            {item.quantity} × {item.name} — {formatMoney(item.lineTotal)}
          </li>
        ))}
      </ul>
      <p>
        Total: <strong>{formatMoney(o.total)}</strong>
      </p>
      <Link className="btn" to="/products">
        Keep shopping
      </Link>
    </>
  );
}
