import { appConfig } from './config/app.config';
import { buildApp } from './app';
import { CatalogClient } from './clients';
import { CartDao, OrderDao } from './repositories';
import { CartService, OrderService } from './services';
import { CartController } from './controllers';
import { CartRouter } from './routes';

const catalogClient = new CatalogClient({
  baseUrl: appConfig.catalogServiceUrl,
  apiPrefix: `/${appConfig.apiContextPath}/${appConfig.apiVersion}`,
});
const cartService = new CartService({ cartDao: new CartDao(), catalogClient });
const orderService = new OrderService({ orderDao: new OrderDao(), cartService });
const cartController = new CartController({ cartService, orderService });
const cartRouter = new CartRouter({ cartController });

const app = buildApp(appConfig, { cartRouter });

app
  .listen({ port: appConfig.port, host: '0.0.0.0' })
  .then(() => app.log.info(`${appConfig.projectName} v${appConfig.projectVersion} ready`))
  .catch((err) => {
    app.log.fatal({ err }, 'Failed to start');
    process.exit(1);
  });

(['SIGINT', 'SIGTERM'] as NodeJS.Signals[]).forEach((sig) =>
  process.on(sig, async () => {
    app.log.info(`Shutting down due to ${sig}`);
    await app.close();
    process.exit(0);
  }),
);

process.on('unhandledRejection', (reason) => {
  app.log.fatal({ reason }, 'Unhandled rejection');
  process.exit(1);
});
