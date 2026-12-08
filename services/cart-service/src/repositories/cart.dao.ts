import type { StoredCart } from '../types/cart.types';

/** In-memory store: carts disappear when the service restarts. Swap for Firestore/Redis later. */
export class CartDao {
  private readonly carts = new Map<string, StoredCart>();

  public findById(id: string): StoredCart | undefined {
    return this.carts.get(id);
  }

  public save(cart: StoredCart): void {
    this.carts.set(cart.id, cart);
  }
}
