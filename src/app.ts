import { createApp, registerElement } from 'nativescript-vue'
import { ImageCacheIt } from '@triniwiz/nativescript-image-cache-it'
import { initGlobals } from './globals'
import Home from './components/Home.vue'

initGlobals()

registerElement('ImageCacheIt', () => ImageCacheIt)

createApp(Home).start()
