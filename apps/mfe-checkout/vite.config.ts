import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { federation } from '@module-federation/vite';

export default defineConfig({
  server: { port: 5002, strictPort: true, origin: 'http://localhost:5002' },
  build: { target: 'esnext' },
  plugins: [
    react(),
    federation({
      name: 'checkout',
      filename: 'remoteEntry.js',
      exposes: {
        './Cart': './src/pages/Cart.tsx',
        './Checkout': './src/pages/Checkout.tsx',
        './OrderConfirmation': './src/pages/OrderConfirmation.tsx',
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
