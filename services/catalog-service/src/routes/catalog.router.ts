import type { FastifyPluginAsync } from 'fastify';
import type { CatalogController, ListProductsQuery, ProductParams } from '../controllers';

export interface CatalogRouterConfig {
  catalogController: CatalogController;
}

const listProductsSchema = {
  querystring: {
    type: 'object',
    properties: {
      category: { type: 'string' },
      q: { type: 'string' },
      limit: { type: 'integer', minimum: 1, maximum: 100 },
      offset: { type: 'integer', minimum: 0 },
    },
  },
};

export class CatalogRouter {
  private readonly catalogController: CatalogController;

  constructor(config: CatalogRouterConfig) {
    this.catalogController = config.catalogController;
  }

  /** Returned as a Fastify plugin; app.ts mounts it under /api/v1. */
  public buildPlugin(): FastifyPluginAsync {
    const c = this.catalogController;
    return async (app) => {
      app.get('/health-check', c.healthCheck);
      app.get('/categories', c.listCategories);
      app.get<{ Querystring: ListProductsQuery }>(
        '/products',
        { schema: listProductsSchema },
        c.listProducts,
      );
      app.get<{ Params: ProductParams }>('/products/:idOrSlug', c.getProduct);
    };
  }
}
