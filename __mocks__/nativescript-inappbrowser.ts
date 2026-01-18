import { vi } from 'vitest'

export const InAppBrowser = {
  isAvailable: vi.fn().mockResolvedValue(true),
  open: vi.fn().mockResolvedValue(undefined),
}
