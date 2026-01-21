import { ref, watch, onMounted } from 'nativescript-vue'
import { Application, ApplicationSettings } from '@nativescript/core'
import { STORAGE_KEYS } from './constants'

// 建立全域單例狀態
const isDarkMode = ref(false)
let isInitialized = false

// 統一處理狀態持久化
watch(isDarkMode, newValue => {
  try {
    ApplicationSettings.setBoolean(STORAGE_KEYS.DARK_MODE, newValue)
  } catch (error) {
    console.error('Error saving theme preference:', error)
  }
})

export function useTheme() {
  // 延遲初始化 確保在 App 啟動後 (Vue Component mounted 時) 才讀取系統設定
  // 避免 Android 在 setup 階段 (Context 未就緒) 調用導致崩潰
  onMounted(() => {
    if (!isInitialized) {
      isInitialized = true
      try {
        if (ApplicationSettings.hasKey(STORAGE_KEYS.DARK_MODE)) {
          isDarkMode.value = ApplicationSettings.getBoolean(
            STORAGE_KEYS.DARK_MODE,
          )
        } else {
          isDarkMode.value = Application.systemAppearance() === 'dark'
        }
      } catch (error) {
        console.error('Error initializing theme:', error)
      }
    }
  })

  function toggleTheme() {
    isDarkMode.value = !isDarkMode.value
  }

  return {
    isDarkMode,
    toggleTheme,
  }
}
