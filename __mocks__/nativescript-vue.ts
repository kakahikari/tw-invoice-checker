import { vi } from 'vitest'

export const ref = (value: any) => ({ value })
export const computed = (fn: () => any) => ({ value: fn() })
export const reactive = (value: any) => value
export const watch = vi.fn()
export const onMounted = vi.fn()
export const onUnmounted = vi.fn()
