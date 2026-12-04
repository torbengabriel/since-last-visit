import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const src = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Point straight at the source code, so changes show up instantly without a build.
export default defineConfig({
  // Relative paths, so the built demo works on GitHub Pages under /<repo>/.
  base: './',
  plugins: [vue()],
  resolve: {
    alias: {
      '@since-last-visit/core': src('../../packages/core/src/index.ts'),
      '@since-last-visit/vue': src('../../packages/vue/src/index.ts'),
    },
  },
});
