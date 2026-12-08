import type { Cart, CheckoutRequest, Order } from '@shop/contracts';
import { ApiError, cartApi } from './api';
import { notifyCartChanged } from './events';

const STORAGE_KEY = 'shop.cartId';

function readCartId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeCartId(id: string | null): void {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable: the cart just won't survive a reload */
  }
}

/** Current cart, or null if there is none (or the service restarted and forgot it). */
export async function loadCart(): Promise<Cart | null> {
  const id = readCartId();
  if (!id) return null;
  try {
    return await cartApi.get(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      writeCartId(null);
      return null;
    }
    throw err;
  }
}

async function ensureCartId(): Promise<string> {
  const existing = await loadCart();
  if (existing) return existing.id;
  const created = await cartApi.create();
  writeCartId(created.id);
  return created.id;
}

function requireCartId(): string {
  const id = readCartId();
  if (!id) throw new Error('There is no cart yet');
  return id;
}

export async function addToCart(productId: string, quantity = 1): Promise<Cart> {
  const cart = await cartApi.addItem(await ensureCartId(), productId, quantity);
  notifyCartChanged();
  return cart;
}

export async function updateQuantity(productId: string, quantity: number): Promise<Cart> {
  const cart = await cartApi.setQuantity(requireCartId(), productId, quantity);
  notifyCartChanged();
  return cart;
}

export async function removeFromCart(productId: string): Promise<Cart> {
  const cart = await cartApi.removeItem(requireCartId(), productId);
  notifyCartChanged();
  return cart;
}

export async function placeOrder(request: CheckoutRequest): Promise<Order> {
  const order = await cartApi.checkout(requireCartId(), request);
  notifyCartChanged();
  return order;
}
