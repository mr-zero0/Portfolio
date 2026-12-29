import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function copyStaticAssetsPlugin() {
  const srcAssets = path.resolve(process.cwd(), 'assets');
  const mime = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.pdf': 'application/pdf',
    '.json': 'application/json',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
  };

  return {
    name: 'serve-and-copy-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url) return next();
        const cleanUrl = req.url.split('?')[0];
        if (cleanUrl === '/manifest.json') {
          const mf = path.resolve(process.cwd(), 'manifest.json');
          if (fs.existsSync(mf)) {
            res.setHeader('Content-Type', 'application/json');
            fs.createReadStream(mf).pipe(res);
            return;
          }
        }
        if (cleanUrl.startsWith('/assets/')) {
          const rel = decodeURIComponent(cleanUrl.slice('/assets/'.length));
          const filePath = path.resolve(srcAssets, rel);
          if (filePath.startsWith(srcAssets) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            const ext = path.extname(filePath).toLowerCase();
            res.setHeader('Content-Type', mime[ext] || 'application/octet-stream');
            fs.createReadStream(filePath).pipe(res);
            return;
          }
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const distAssets = path.join(distDir, 'assets');
      if (fs.existsSync(srcAssets)) {
        fs.mkdirSync(distAssets, { recursive: true });
        fs.cpSync(srcAssets, distAssets, { recursive: true });
      }
      const mf = path.resolve(process.cwd(), 'manifest.json');
      if (fs.existsSync(mf)) {
        fs.copyFileSync(mf, path.join(distDir, 'manifest.json'));
      }
    },
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react(), copyStaticAssetsPlugin()],
  server: {
    port: 8765,
    strictPort: true,
    open: false,
  },
  preview: {
    port: 8765,
    strictPort: true,
  },
});
