import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  outDir: './pages',
  build: { assets: 'assets' },
  devToolbar: { enabled: false },
});
