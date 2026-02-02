import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dotenv from 'dotenv';

// Charger les variables d'environnement depuis le fichier `.env`
dotenv.config();

// Exporter la configuration Vite
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 8080,
    proxy: {
      '/dolibarr': {
        target: 'http://localhost',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('error', (err, req, res) => {
            console.log('proxy error', err);
          });
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      }
    }
  },
  define: {
    'process.env': process.env, // Injecter les variables d'environnement dans le projet
  },
});
