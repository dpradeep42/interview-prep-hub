import { copyFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/interview-prep-hub/',
  plugins: [
    react(),
    {
      name: 'github-pages-spa-fallback',
      apply: 'build',
      writeBundle(options) {
        const dir = options.dir ?? 'dist';
        copyFileSync(`${dir}/index.html`, `${dir}/404.html`);
      },
    },
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
