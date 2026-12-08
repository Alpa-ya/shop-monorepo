import { randomUUID } from 'node:crypto';
import Fastify, { type FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import type { AppConfig } from './config/app.config';
import { registerCorrelationId } from './plugins/correlation-id';
import { registerErrorHandler } from './plugins/error-handler';
import type { CatalogRouter } from './routes';

export interface AppRouters {
  catalogRouter: CatalogRouter;
}

export function buildApp(config: AppConfig, routers: AppRouters): FastifyInstance {
  const app = Fastify({
    logger: {
      level: config.logLevel,
      transport: config.env === 'development' ? { target: 'pino-pretty' } : undefined,
    },
    requestIdHeader: 'x-correlation-id',
    genReqId: () => randomUUID(),
  });

  app.register(helmet);
  app.register(cors, { origin: true });
  registerCorrelationId(app);
  registerErrorHandler(app);

  const prefix = `/${config.apiContextPath}/${config.apiVersion}`;
  app.register(routers.catalogRouter.buildPlugin(), { prefix });

  return app;
}
