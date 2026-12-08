// Micro frontends must not import each other. They talk through browser events instead.
const CART_CHANGED = 'shop:cart-changed';

export function notifyCartChanged(): void {
  window.dispatchEvent(new CustomEvent(CART_CHANGED));
}

/** Returns an unsubscribe function. */
export function onCartChanged(listener: () => void): () => void {
  window.addEventListener(CART_CHANGED, listener);
  return () => window.removeEventListener(CART_CHANGED, listener);
}
