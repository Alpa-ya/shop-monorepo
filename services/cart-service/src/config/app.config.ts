import 'dotenv/config';
import convict from 'convict';

const config = convict({
  projectName: { doc: 'Service name', format: String, default: 'cart-service', env: 'PACKAGE_NAME' },
  projectVersion: { doc: 'Service version', format: String, default: '1.0.0', env: 'PACKAGE_VERSION' },
  apiContextPath: { doc: 'URL context path', format: String, default: 'api', env: 'API_CONTEXT_PATH' },
  apiVersion: { doc: 'API version', format: String, default: 'v1', env: 'API_VERSION' },
  port: { doc: 'HTTP port', format: 'port', default: 4002, env: 'API_PORT' },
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
  catalogServiceUrl: {
    doc: 'Base URL of the catalog service',
    format: String,
    default: 'http://localhost:4001',
    env: 'CATALOG_SERVICE_URL',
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
