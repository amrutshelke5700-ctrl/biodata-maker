import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'llms-and-ard-headers',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawPath = (req.url || '').split('?')[0];
            let decodedPath = rawPath;
            try {
              decodedPath = decodeURIComponent(rawPath);
            } catch {
              decodedPath = rawPath;
            }
            const normalizedPath = decodedPath.replace(/\/+$/, '').toLowerCase();
            if (normalizedPath === '/digital visiting card') {
              res.statusCode = 301;
              res.setHeader('Location', 'https://sadhanbox.in/visiting-card-maker');
              res.end();
              return;
            }
            next();
          });
          server.middlewares.use('/llms.txt', (_req, res, next) => {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            next();
          });
          server.middlewares.use('/.well-known/ard.json', (_req, res) => {
            const ardPath = path.resolve(__dirname, 'public/.well-known/ard.json');
            if (fs.existsSync(ardPath)) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(fs.readFileSync(ardPath, 'utf8'));
            } else {
              res.statusCode = 404;
              res.end('Not found');
            }
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req, res, next) => {
            const rawPath = (req.url || '').split('?')[0];
            let decodedPath = rawPath;
            try {
              decodedPath = decodeURIComponent(rawPath);
            } catch {
              decodedPath = rawPath;
            }
            const normalizedPath = decodedPath.replace(/\/+$/, '').toLowerCase();
            if (normalizedPath === '/digital visiting card') {
              res.statusCode = 301;
              res.setHeader('Location', 'https://sadhanbox.in/visiting-card-maker');
              res.end();
              return;
            }
            next();
          });
          server.middlewares.use('/llms.txt', (_req, res, next) => {
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            next();
          });
          server.middlewares.use('/.well-known/ard.json', (_req, res) => {
            const ardPath = path.resolve(__dirname, 'dist/.well-known/ard.json');
            if (fs.existsSync(ardPath)) {
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.end(fs.readFileSync(ardPath, 'utf8'));
            } else {
              res.statusCode = 404;
              res.end('Not found');
            }
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      sourcemap: false,
      target: 'es2020',
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (id.includes('/node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
            if (
              id.includes('/node_modules/pdf-lib/') ||
              id.includes('/node_modules/@pdf-lib/') ||
              id.includes('/node_modules/pako/')
            ) {
              return 'vendor-pdf-lib';
            }
            if (id.includes('/node_modules/pdfjs-dist/')) {
              return 'vendor-pdfjs';
            }
            if (
              id.includes('/node_modules/jspdf/') ||
              id.includes('/node_modules/html2pdf.js/') ||
              id.includes('/node_modules/html2canvas/')
            ) {
              return 'vendor-pdf-export';
            }
            if (
              id.includes('/node_modules/@imgly/background-removal/') ||
              id.includes('/node_modules/onnxruntime-web/')
            ) {
              return 'vendor-bg-removal';
            }
            if (
              id.includes('/node_modules/browser-image-compression/') ||
              id.includes('/node_modules/react-easy-crop/') ||
              id.includes('/node_modules/qrcode/') ||
              id.includes('/node_modules/qrcode.react/') ||
              id.includes('/node_modules/jsqr/')
            ) {
              return 'vendor-media-utils';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
