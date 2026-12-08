import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig({
  server: { port: 5001, strictPort: true, origin: 'http://localhost:5001' },
  build: { target: 'esnext' },
  plugins: [
    react(),
    federation({
      name: 'catalog',
      filename: 'remoteEntry.js',
      exposes: {
        './Home': './src/pages/Home.tsx',
        './Catalogue': './src/pages/Catalogue.tsx',
        './ProductDetail': './src/pages/ProductDetail.tsx',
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
