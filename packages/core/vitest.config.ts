import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Simulated browser, so localStorage and document.visibilityState exist in tests.
    environment: 'happy-dom',
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
  },
});
