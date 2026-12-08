import type { Cart, Category, CheckoutRequest, Order, Paged, Product } from '@shop/contracts';

// The browser only ever talks to these two prefixes. In dev the shell's Vite proxy forwards them
// to the services; on GCP a load balancer path rule will do the same.
const CATALOG = '/api/catalog';
const CART = '/api/cart';

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  // content-type is only sent with a body: Fastify rejects an empty JSON body.
  const res = await fetch(url, {
    method,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string };
    throw new ApiError(res.status, err.message ?? `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export const catalogApi = {
  listCategories: () => request<Category[]>(`${CATALOG}/categories`),

  listProducts: (params: { category?: string; q?: string; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') qs.set(key, String(value));
    }
    return request<Paged<Product>>(`${CATALOG}/products?${qs.toString()}`);
  },

  getProduct: (idOrSlug: string) =>
    request<Product>(`${CATALOG}/products/${encodeURIComponent(idOrSlug)}`),
};

export const cartApi = {
  create: () => request<Cart>(`${CART}/carts`, 'POST'),
  get: (cartId: string) => request<Cart>(`${CART}/carts/${cartId}`),
  addItem: (cartId: string, productId: string, quantity: number) =>
    request<Cart>(`${CART}/carts/${cartId}/items`, 'POST', { productId, quantity }),
  setQuantity: (cartId: string, productId: string, quantity: number) =>
    request<Cart>(`${CART}/carts/${cartId}/items/${encodeURIComponent(productId)}`, 'PATCH', {
      quantity,
    }),
  removeItem: (cartId: string, productId: string) =>
    request<Cart>(`${CART}/carts/${cartId}/items/${encodeURIComponent(productId)}`, 'DELETE'),
  checkout: (cartId: string, body: CheckoutRequest) =>
    request<Order>(`${CART}/carts/${cartId}/checkout`, 'POST', body),
};

export const orderApi = {
  get: (orderId: string) => request<Order>(`${CART}/orders/${orderId}`),
};
