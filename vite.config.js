import { defineConfig } from 'vite';

const isWebBuild = process.env.BUILD_TARGET === 'web';

export default defineConfig({
  base: isWebBuild ? '/play/' : './',
  esbuild: {
    target: 'es2022',
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : []
  },
  build: {
    outDir: isWebBuild ? 'dist/play' : 'dist',
    emptyOutDir: true,
    target: 'es2022',
    cssMinify: true
  }
});
