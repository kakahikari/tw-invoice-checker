import { defineConfig } from 'vitest/config'
import { resolve } from 'path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'happy-dom',
    include: ['src/**/*.{test,spec}.ts'],
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/**/*.spec.ts', 'src/**/*.test.ts'],
    },
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, './src'),
      '@': resolve(__dirname, './src'),
      'nativescript-vue': resolve(__dirname, './__mocks__/nativescript-vue.ts'),
      '@nativescript/core': resolve(
        __dirname,
        './__mocks__/@nativescript/core.ts',
      ),
      'nativescript-inappbrowser': resolve(
        __dirname,
        './__mocks__/nativescript-inappbrowser.ts',
      ),
    },
  },
})
