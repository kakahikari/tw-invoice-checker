import { vi } from 'vitest'

// Mock nativescript-vue
vi.mock('nativescript-vue', () => ({
  ref: (value: any) => ({ value }),
  computed: (fn: () => any) => ({ value: fn() }),
  reactive: (value: any) => value,
  watch: vi.fn(),
  onMounted: vi.fn(),
  onUnmounted: vi.fn(),
}))

// Mock @nativescript/core
vi.mock('@nativescript/core', () => ({
  ApplicationSettings: {
    getString: vi.fn(),
    setString: vi.fn(),
    getBoolean: vi.fn(),
    setBoolean: vi.fn(),
  },
  Http: {
    getJSON: vi.fn(),
  },
  Utils: {
    openUrl: vi.fn(),
  },
  Application: {
    android: {
      nativeApp: {
        getApplicationContext: vi.fn(),
      },
    },
  },
}))

// Mock nativescript-inappbrowser
vi.mock('nativescript-inappbrowser', () => ({
  InAppBrowser: {
    isAvailable: vi.fn().mockResolvedValue(true),
    open: vi.fn().mockResolvedValue(undefined),
  },
}))
