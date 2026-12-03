import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  // Users bring their own Vue; the core is bundled as a normal dependency.
  external: ['vue', '@since-last-visit/core'],
});
