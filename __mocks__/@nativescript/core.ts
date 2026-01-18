import { vi } from 'vitest'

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
