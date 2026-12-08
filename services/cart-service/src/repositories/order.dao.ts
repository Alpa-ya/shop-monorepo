import type { Order } from '@shop/contracts';

export class OrderDao {
  private readonly orders = new Map<string, Order>();

  public findById(id: string): Order | undefined {
    return this.orders.get(id);
  }

  public save(order: Order): void {
    this.orders.set(order.id, order);
  }
}
