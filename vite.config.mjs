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
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // Keep manifest at ./manifest.json (not hashed into ./assets/) so its relative icon paths always resolve
        return html.replace(/href="[^"]*manifest[^"]*\.json"/i, 'href="./manifest.json"');
      },
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const distAssets = path.join(distDir, 'assets');
      // Keep originals locally but skip shipping unused/duplicate files into dist/assets/
      const skipNames = new Set([
        'signature.json',
        'avatar.png',
        'avatar-cutout.png',
        'favicon-32.png',
        'apple-touch-icon.png',
      ]);
      if (fs.existsSync(srcAssets)) {
        fs.mkdirSync(distAssets, { recursive: true });
        fs.cpSync(srcAssets, distAssets, {
          recursive: true,
          filter: (src) => !/\.(mp4|mov|webm|mkv|avi)$/i.test(src) && !skipNames.has(path.basename(src).toLowerCase()),
        });
      }
      // Remove any hashed manifest copy Vite emitted into dist/assets/
      if (fs.existsSync(distAssets)) {
        for (const f of fs.readdirSync(distAssets)) {
          if (/^manifest-.*\.json$/i.test(f)) {
            fs.unlinkSync(path.join(distAssets, f));
          }
        }
      }
      const mf = path.resolve(process.cwd(), 'manifest.json');
      if (fs.existsSync(mf)) {
        fs.copyFileSync(mf, path.join(distDir, 'manifest.json'));
      }
      const distHtmlPath = path.join(distDir, 'index.html');
      if (fs.existsSync(distHtmlPath)) {
        const html = fs.readFileSync(distHtmlPath, 'utf8');
        const fixed = html.replace(/href="\.?\/?assets\/manifest-[^"]+\.json"/i, 'href="./manifest.json"');
        if (fixed !== html) fs.writeFileSync(distHtmlPath, fixed, 'utf8');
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
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-vendor', test: /node_modules[\\/]three[\\/]/ },
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'motion-vendor', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils|gsap)[\\/]/ },
            { name: 'ui-vendor', test: /node_modules[\\/](open-glass-ui|lucide-react|simple-icons)[\\/]/ },
          ],
        },
      },
    },
  },
});
