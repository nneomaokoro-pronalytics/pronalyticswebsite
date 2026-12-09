import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
    // Every test file shares the one test database, so files run one at a time.
    fileParallelism: false,
    testTimeout: 30000,
    // The first getPayload in a run boots Payload and syncs the schema, which can take longer than the 10 s default.
    hookTimeout: 60000,
  },
})
