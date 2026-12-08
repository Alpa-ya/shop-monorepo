import type { Product } from '@shop/contracts';
import { AppError, NotFoundError } from '../utils/errors';

export interface CatalogClientConfig {
  baseUrl: string;
  apiPrefix: string;
}

/** Service-to-service call. Forwards the correlation id so one request can be traced end to end. */
export class CatalogClient {
  private readonly baseUrl: string;

  private readonly apiPrefix: string;

  constructor(config: CatalogClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.apiPrefix = config.apiPrefix;
  }

  public async getProduct(idOrSlug: string, correlationId?: string): Promise<Product> {
    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${this.apiPrefix}/products/${encodeURIComponent(idOrSlug)}`, {
        headers: correlationId ? { 'x-correlation-id': correlationId } : {},
      });
    } catch {
      throw new AppError('Catalog service is unreachable', 502, 'UPSTREAM_UNAVAILABLE');
    }
    if (res.status === 404) throw new NotFoundError(`Product "${idOrSlug}" not found`);
    if (!res.ok) throw new AppError('Catalog service error', 502, 'UPSTREAM_ERROR');
    return (await res.json()) as Product;
  }
}
