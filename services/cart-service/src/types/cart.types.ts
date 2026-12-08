import type { Money } from '@shop/contracts';

/** What we persist. Totals are derived on read, never stored. */
export interface StoredCartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  unitPrice: Money;
  quantity: number;
}

export interface StoredCart {
  id: string;
  items: StoredCartItem[];
}
