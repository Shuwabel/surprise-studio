/// <reference types="vitest/config" />
import { defineConfig } from 'vite'

export default defineConfig({
  build: { assetsInlineLimit: 0 },
  esbuild: { jsx: 'automatic' },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
})
