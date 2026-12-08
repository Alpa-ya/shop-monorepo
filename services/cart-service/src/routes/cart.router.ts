import type { FastifyPluginAsync } from 'fastify';
import type {
  AddItemRoute,
  CartController,
  CartRoute,
  CheckoutRoute,
  ItemRoute,
  OrderRoute,
  SetQuantityRoute,
} from '../controllers';

export interface CartRouterConfig {
  cartController: CartController;
}

const quantity = (min: number) => ({ type: 'integer', minimum: min, maximum: 99 });
const text = { type: 'string', minLength: 1, maxLength: 200 };

const addItemSchema = {
  body: {
    type: 'object',
    required: ['productId', 'quantity'],
    properties: { productId: text, quantity: quantity(1) },
  },
};

const setQuantitySchema = {
  body: { type: 'object', required: ['quantity'], properties: { quantity: quantity(0) } },
};

const checkoutSchema = {
  body: {
    type: 'object',
    required: ['customer', 'address'],
    properties: {
      customer: {
        type: 'object',
        required: ['name', 'email'],
        properties: { name: text, email: { type: 'string', format: 'email' } },
      },
      address: {
        type: 'object',
        required: ['line1', 'city', 'postalCode', 'country'],
        properties: {
          line1: text,
          line2: { type: 'string', maxLength: 200 },
          city: text,
          postalCode: text,
          country: text,
        },
      },
    },
  },
};

export class CartRouter {
  private readonly cartController: CartController;

  constructor(config: CartRouterConfig) {
    this.cartController = config.cartController;
  }

  public buildPlugin(): FastifyPluginAsync {
    const c = this.cartController;
    return async (app) => {
      app.get('/health-check', c.healthCheck);
      app.post('/carts', c.createCart);
      app.get<CartRoute>('/carts/:cartId', c.getCart);
      app.post<AddItemRoute>('/carts/:cartId/items', { schema: addItemSchema }, c.addItem);
      app.patch<SetQuantityRoute>(
        '/carts/:cartId/items/:productId',
        { schema: setQuantitySchema },
        c.setQuantity,
      );
      app.delete<ItemRoute>('/carts/:cartId/items/:productId', c.removeItem);
      app.post<CheckoutRoute>('/carts/:cartId/checkout', { schema: checkoutSchema }, c.checkout);
      app.get<OrderRoute>('/orders/:orderId', c.getOrder);
    };
  }
}
