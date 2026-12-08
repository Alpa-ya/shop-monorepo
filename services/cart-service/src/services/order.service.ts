import { randomUUID } from 'node:crypto';
import type { CheckoutRequest, Order } from '@shop/contracts';
import type { OrderDao } from '../repositories';
import { AppError, NotFoundError } from '../utils/errors';
import type { CartService } from './cart.service';

export interface OrderServiceConfig {
  orderDao: OrderDao;
  cartService: CartService;
}

export class OrderService {
  private readonly orderDao: OrderDao;

  private readonly cartService: CartService;

  constructor(config: OrderServiceConfig) {
    this.orderDao = config.orderDao;
    this.cartService = config.cartService;
  }

  /** Demo checkout: no payment step. Turns the cart into a confirmed order and empties the cart. */
  public checkout(cartId: string, request: CheckoutRequest): Order {
    const cart = this.cartService.get(cartId);
    if (cart.items.length === 0) throw new AppError('Cart is empty', 400, 'CART_EMPTY');

    const order: Order = {
      id: randomUUID(),
      status: 'confirmed',
      items: cart.items,
      total: cart.subtotal,
      customer: request.customer,
      address: request.address,
      createdAt: new Date().toISOString(),
    };
    this.orderDao.save(order);
    this.cartService.clear(cartId);
    return order;
  }

  public get(orderId: string): Order {
    const order = this.orderDao.findById(orderId);
    if (!order) throw new NotFoundError(`Order "${orderId}" not found`);
    return order;
  }
}
