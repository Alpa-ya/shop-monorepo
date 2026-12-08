import { appConfig } from './config/app.config';
import { buildApp } from './app';
import { CatalogDao } from './repositories';
import { CatalogService } from './services';
import { CatalogController } from './controllers';
import { CatalogRouter } from './routes';

const catalogDao = new CatalogDao({ dataFile: appConfig.dataFile });
const catalogService = new CatalogService({ catalogDao });
const catalogController = new CatalogController({ catalogService });
const catalogRouter = new CatalogRouter({ catalogController });

const app = buildApp(appConfig, { catalogRouter });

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
