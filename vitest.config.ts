import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

// Vitest resolves the `@/` alias (tsconfig paths) manually so the money-path modules import
// cleanly, and runs in a Node environment (these are pure server/logic units — no DOM).
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
})
