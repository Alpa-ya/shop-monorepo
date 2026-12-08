import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

// Where the micro frontends are served from. Override these when deploying.
const CATALOG_MFE_URL = process.env.CATALOG_MFE_URL ?? 'http://localhost:5001';
const CHECKOUT_MFE_URL = process.env.CHECKOUT_MFE_URL ?? 'http://localhost:5002';

export default defineConfig({
  server: {
    port: 5000,
    strictPort: true,
    // The browser calls /api/catalog/* and /api/cart/*; map them onto each service's /api/v1/*.
    proxy: {
      '/api/catalog': {
        target: 'http://localhost:4001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/catalog/, '/api/v1'),
      },
      '/api/cart': {
        target: 'http://localhost:4002',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/cart/, '/api/v1'),
      },
    },
  },
  build: { target: 'esnext' },
  plugins: [
    react(),
    federation({
      name: 'shell',
      remotes: {
        catalog: { type: 'module', name: 'catalog', entry: `${CATALOG_MFE_URL}/remoteEntry.js` },
        checkout: { type: 'module', name: 'checkout', entry: `${CHECKOUT_MFE_URL}/remoteEntry.js` },
      },
      shared: {
        react: { singleton: true },
        'react/': { singleton: true },
        'react-dom': { singleton: true },
        'react-dom/': { singleton: true },
        'react-router-dom': { singleton: true },
      },
    }),
  ],
});
