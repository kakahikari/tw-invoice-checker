import { defineConfig, mergeConfig, UserConfig } from 'vite'
import { vueConfig } from '@nativescript/vite'

export default defineConfig(({ mode }): UserConfig => {
  return mergeConfig(vueConfig({ mode }), {
    server: {
      host: '0.0.0.0',
      port: 5173,
    },
  })
})
