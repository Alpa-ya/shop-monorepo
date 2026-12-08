/** Types shared between services and frontends. Types only - no runtime code. */

export interface Money {
  /** Amount in minor units (cents). */
  amountCents: number;
  /** ISO 4217 currency code, e.g. "EUR". */
  currency: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  parentId?: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  description: string;
  categoryIds: string[];
  price: Money;
  /** Empty string when the product has no image. */
  imageUrl: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  unitPrice: Money;
  quantity: number;
  lineTotal: Money;
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalQuantity: number;
  subtotal: Money;
}

export interface Customer {
  name: string;
  email: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface CheckoutRequest {
  customer: Customer;
  address: Address;
}

export interface Order {
  id: string;
  status: 'confirmed';
  items: CartItem[];
  total: Money;
  customer: Customer;
  address: Address;
  createdAt: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}
