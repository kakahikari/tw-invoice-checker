import { ref, computed, watch, onMounted } from 'nativescript-vue'
import { ApplicationSettings } from '@nativescript/core'
import { STORAGE_KEYS, KEYPAD_LAYOUTS } from './constants'

// 建立全域單例狀態（預設值）
const isLayoutReversed = ref(false)
let isInitialized = false

// 統一處理狀態持久化
watch(isLayoutReversed, newValue => {
  try {
    ApplicationSettings.setBoolean(
      STORAGE_KEYS.KEYPAD_LAYOUT_REVERSED,
      newValue,
    )
  } catch (error) {
    console.error('Error saving keypad layout:', error)
  }
})

/**
 * 鍵盤佈局管理 Composable
 *
 * 提供全域鍵盤佈局狀態管理與持久化
 */
export function useKeypadLayout() {
  onMounted(() => {
    if (!isInitialized) {
      isInitialized = true
      try {
        isLayoutReversed.value = ApplicationSettings.getBoolean(
          STORAGE_KEYS.KEYPAD_LAYOUT_REVERSED,
          false,
        )
      } catch (error) {
        console.error('Error initializing keypad layout:', error)
      }
    }
  })

  /**
   * 當前鍵盤佈局
   */
  const currentLayout = computed(() => {
    return isLayoutReversed.value
      ? KEYPAD_LAYOUTS.REVERSED
      : KEYPAD_LAYOUTS.NORMAL
  })

  /**
   * 切換鍵盤佈局（正常 ↔ 反轉）
   */
  function toggleLayout() {
    isLayoutReversed.value = !isLayoutReversed.value
  }

  return {
    isLayoutReversed, // 唯讀的 ref
    currentLayout,
    toggleLayout,
  }
}
