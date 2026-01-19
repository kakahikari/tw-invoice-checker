import { NativeScriptConfig } from '@nativescript/core'

export default {
  id: 'tw.kakahikari.invoicechecker',
  appPath: 'src',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none',
  },
  bundlerConfigPath: 'vite.config.ts',
  bundler: 'vite',
} as NativeScriptConfig
