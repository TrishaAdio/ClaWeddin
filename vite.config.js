import { defineConfig } from 'vite';
import wedding from './plugins/wedding-plugin.js';

export default defineConfig({
  plugins: [wedding()],
  build: {
    target: 'es2020',
    cssMinify: 'lightningcss',
    // Keep GSAP/Lenis/lightbox etc. in their own lazily-loaded chunks.
    modulePreload: { polyfill: false },
    assetsInlineLimit: 0,
    reportCompressedSize: true,
  },
  css: { transformer: 'lightningcss', lightningcss: { targets: { safari: (14 << 16), chrome: (90 << 16), firefox: (90 << 16) } } },
  server: { host: true },
  preview: { host: true },
});
