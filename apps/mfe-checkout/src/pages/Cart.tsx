import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Cart as CartModel } from '@shop/contracts';
import { formatMoney, loadCart, removeFromCart, updateQuantity } from '@shop/web-kit';

export default function Cart() {
  const [cart, setCart] = useState<CartModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCart()
      .then(setCart)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const run = async (action: () => Promise<CartModel>) => {
    setError('');
    try {
      setCart(await action());
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (loading) return <p className="muted">Loading cart…</p>;

  if (!cart || cart.items.length === 0) {
    return (
      <>
        <h1>Your cart</h1>
        {error && <p className="error">{error}</p>}
        <p>Your cart is empty.</p>
        <Link className="btn" to="/products">
          Continue shopping
        </Link>
      </>
    );
  }

  return (
    <>
      <h1>Your cart</h1>
      {error && <p className="error">{error}</p>}

      <table className="table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Total</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {cart.items.map((item) => (
            <tr key={item.productId}>
              <td>
                <Link to={`/products/${item.slug}`}>{item.name}</Link>
              </td>
              <td>{formatMoney(item.unitPrice)}</td>
              <td>
                <div className="stepper">
                  <button
                    aria-label="Decrease quantity"
                    onClick={() => run(() => updateQuantity(item.productId, item.quantity - 1))}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    aria-label="Increase quantity"
                    disabled={item.quantity >= 99}
                    onClick={() => run(() => updateQuantity(item.productId, item.quantity + 1))}
                  >
                    +
                  </button>
                </div>
              </td>
              <td>{formatMoney(item.lineTotal)}</td>
              <td>
                <button className="link" onClick={() => run(() => removeFromCart(item.productId))}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="summary">
        <p>
          Subtotal: <strong>{formatMoney(cart.subtotal)}</strong>
        </p>
        <Link className="btn" to="/checkout">
          Proceed to checkout
        </Link>
      </div>
    </>
  );
}
