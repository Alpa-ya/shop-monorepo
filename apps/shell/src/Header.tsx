import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { loadCart, onCartChanged } from '@shop/web-kit';

export default function Header() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const refresh = () =>
      loadCart()
        .then((cart) => setCount(cart?.totalQuantity ?? 0))
        .catch(() => setCount(0));
    refresh();
    return onCartChanged(refresh);
  }, []);

  return (
    <header className="header">
      <div className="container nav">
        <NavLink to="/" className="brand">
          Shop
        </NavLink>
        <nav>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/products">Catalogue</NavLink>
          <NavLink to="/cart">Cart{count > 0 ? ` (${count})` : ''}</NavLink>
        </nav>
      </div>
    </header>
  );
}
