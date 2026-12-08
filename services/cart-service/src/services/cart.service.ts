import { randomUUID } from 'node:crypto';
import type { Cart } from '@shop/contracts';
import type { CatalogClient } from '../clients';
import type { CartDao } from '../repositories';
import type { StoredCart } from '../types/cart.types';
import { NotFoundError } from '../utils/errors';

const MAX_QUANTITY = 99;
const DEFAULT_CURRENCY = 'EUR';

export interface CartServiceConfig {
  cartDao: CartDao;
  catalogClient: CatalogClient;
}

function toCart(stored: StoredCart): Cart {
  const items = stored.items.map((item) => ({
    ...item,
    lineTotal: {
      amountCents: item.unitPrice.amountCents * item.quantity,
      currency: item.unitPrice.currency,
    },
  }));
  return {
    id: stored.id,
    items,
    totalQuantity: items.reduce((sum, i) => sum + i.quantity, 0),
    subtotal: {
      amountCents: items.reduce((sum, i) => sum + i.lineTotal.amountCents, 0),
      currency: items[0]?.unitPrice.currency ?? DEFAULT_CURRENCY,
    },
  };
}

export class CartService {
  private readonly cartDao: CartDao;

  private readonly catalogClient: CatalogClient;

  constructor(config: CartServiceConfig) {
    this.cartDao = config.cartDao;
    this.catalogClient = config.catalogClient;
  }

  public create(): Cart {
    const stored: StoredCart = { id: randomUUID(), items: [] };
    this.cartDao.save(stored);
    return toCart(stored);
  }

  public get(cartId: string): Cart {
    return toCart(this.require(cartId));
  }

  public async addItem(
    cartId: string,
    productId: string,
    quantity: number,
    correlationId?: string,
  ): Promise<Cart> {
    const cart = this.require(cartId);
    // Price comes from the catalog service, never from the browser.
    const product = await this.catalogClient.getProduct(productId, correlationId);
    const existing = cart.items.find((i) => i.productId === product.id);
    if (existing) {
      existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + quantity);
    } else {
      cart.items.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.imageUrl,
        unitPrice: product.price,
        quantity,
      });
    }
    this.cartDao.save(cart);
    return toCart(cart);
  }

  /** quantity 0 removes the line. */
  public setQuantity(cartId: string, productId: string, quantity: number): Cart {
    const cart = this.require(cartId);
    const item = cart.items.find((i) => i.productId === productId);
    if (!item) throw new NotFoundError(`Item "${productId}" is not in the cart`);
    if (quantity === 0) {
      cart.items = cart.items.filter((i) => i.productId !== productId);
    } else {
      item.quantity = quantity;
    }
    this.cartDao.save(cart);
    return toCart(cart);
  }

  public removeItem(cartId: string, productId: string): Cart {
    return this.setQuantity(cartId, productId, 0);
  }

  public clear(cartId: string): void {
    const cart = this.require(cartId);
    cart.items = [];
    this.cartDao.save(cart);
  }

  private require(cartId: string): StoredCart {
    const cart = this.cartDao.findById(cartId);
    if (!cart) throw new NotFoundError(`Cart "${cartId}" not found`);
    return cart;
  }
}
