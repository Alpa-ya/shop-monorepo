import type { FastifyRequest } from 'fastify';
import type { CatalogService } from '../services';

export interface CatalogControllerConfig {
  catalogService: CatalogService;
}

export interface ListProductsQuery {
  category?: string;
  q?: string;
  limit?: number;
  offset?: number;
}

export interface ProductParams {
  idOrSlug: string;
}

/** Handlers are arrow functions so they keep `this` when Fastify calls them. */
export class CatalogController {
  private readonly catalogService: CatalogService;

  constructor(config: CatalogControllerConfig) {
    this.catalogService = config.catalogService;
  }

  public healthCheck = async () => ({ status: 'ok' });

  public listCategories = async () => this.catalogService.listCategories();

  public listProducts = async (request: FastifyRequest<{ Querystring: ListProductsQuery }>) => {
    const { category, q, limit = 12, offset = 0 } = request.query;
    return this.catalogService.listProducts({ category, q, limit, offset });
  };

  public getProduct = async (request: FastifyRequest<{ Params: ProductParams }>) =>
    this.catalogService.getProduct(request.params.idOrSlug);
}
