import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CheckoutRequest } from '@shop/contracts';
import type { CartService, OrderService } from '../services';

export interface CartControllerConfig {
  cartService: CartService;
  orderService: OrderService;
}

type CartParams = { cartId: string };
type ItemParams = { cartId: string; productId: string };

export interface AddItemRoute {
  Params: CartParams;
  Body: { productId: string; quantity: number };
}
export interface ItemRoute {
  Params: ItemParams;
}
export interface SetQuantityRoute {
  Params: ItemParams;
  Body: { quantity: number };
}
export interface CartRoute {
  Params: CartParams;
}
export interface CheckoutRoute {
  Params: CartParams;
  Body: CheckoutRequest;
}
export interface OrderRoute {
  Params: { orderId: string };
}

export class CartController {
  private readonly cartService: CartService;

  private readonly orderService: OrderService;

  constructor(config: CartControllerConfig) {
    this.cartService = config.cartService;
    this.orderService = config.orderService;
  }

  public healthCheck = async () => ({ status: 'ok' });

  public createCart = async (_request: FastifyRequest, reply: FastifyReply) => {
    reply.code(201);
    return this.cartService.create();
  };

  public getCart = async (request: FastifyRequest<CartRoute>) =>
    this.cartService.get(request.params.cartId);

  public addItem = async (request: FastifyRequest<AddItemRoute>) =>
    this.cartService.addItem(
      request.params.cartId,
      request.body.productId,
      request.body.quantity,
      request.id,
    );

  public setQuantity = async (request: FastifyRequest<SetQuantityRoute>) =>
    this.cartService.setQuantity(
      request.params.cartId,
      request.params.productId,
      request.body.quantity,
    );

  public removeItem = async (request: FastifyRequest<ItemRoute>) =>
    this.cartService.removeItem(request.params.cartId, request.params.productId);

  public checkout = async (request: FastifyRequest<CheckoutRoute>, reply: FastifyReply) => {
    const order = this.orderService.checkout(request.params.cartId, request.body);
    reply.code(201);
    return order;
  };

  public getOrder = async (request: FastifyRequest<OrderRoute>) =>
    this.orderService.get(request.params.orderId);
}
