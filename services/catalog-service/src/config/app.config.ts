import 'dotenv/config';
import convict from 'convict';

// Same env-var names as the Express boilerplate (PACKAGE_NAME, API_PORT, ...),
// but every value has a default so the service starts with no .env file.
const config = convict({
  projectName: { doc: 'Service name', format: String, default: 'catalog-service', env: 'PACKAGE_NAME' },
  projectVersion: { doc: 'Service version', format: String, default: '1.0.0', env: 'PACKAGE_VERSION' },
  apiContextPath: { doc: 'URL context path', format: String, default: 'api', env: 'API_CONTEXT_PATH' },
  apiVersion: { doc: 'API version', format: String, default: 'v1', env: 'API_VERSION' },
  port: { doc: 'HTTP port', format: 'port', default: 4001, env: 'API_PORT' },
  logLevel: {
    doc: 'Logging level',
    format: ['fatal', 'error', 'warn', 'info', 'debug', 'trace'],
    default: 'info',
    env: 'LOG_LEVEL',
  },
  env: {
    doc: 'Application environment',
    format: ['production', 'development', 'test'],
    default: 'development',
    env: 'ENV',
  },
  dataFile: {
    doc: 'Catalog JSON file, relative to the service folder',
    format: String,
    default: 'data/catalog.json',
    env: 'CATALOG_DATA_FILE',
  },
});

try {
  config.validate({ allowed: 'strict' });
} catch (err) {
  console.error(`Configuration validation failed: ${(err as Error).message}`);
  process.exit(1);
}

export const appConfig = config.getProperties();
export type AppConfig = typeof appConfig;
