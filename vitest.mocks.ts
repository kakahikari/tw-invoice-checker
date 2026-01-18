import { vi } from 'vitest'

// Mock nativescript-vue exports
export const ref = (value: any) => ({ value })
export const computed = (fn: () => any) => ({ value: fn() })
export const reactive = (value: any) => value
export const watch = vi.fn()
export const onMounted = vi.fn()
export const onUnmounted = vi.fn()

// Mock @nativescript/core exports
export const ApplicationSettings = {
  getString: vi.fn(),
  setString: vi.fn(),
  getBoolean: vi.fn(),
  setBoolean: vi.fn(),
}

export const Http = {
  getJSON: vi.fn(),
}

export const Utils = {
  openUrl: vi.fn(),
}

export const Application = {
  android: {
    nativeApp: {
      getApplicationContext: vi.fn(),
    },
  },
}

// Mock nativescript-inappbrowser exports
export const InAppBrowser = {
  isAvailable: vi.fn().mockResolvedValue(true),
  open: vi.fn().mockResolvedValue(undefined),
}
