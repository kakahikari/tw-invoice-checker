<script lang="ts" setup>
// 九宮格數字鍵盤組件
import { computed, onUnmounted, ref, watch } from 'nativescript-vue'
import { useAppSound } from '../composables/useAppSound'
import { useKeypadLayout } from '../keypad'
import { useTheme } from '../theme'
import { themeColors, getColor, getButtonColors } from '../colors'
import ToolbarKeypad from './ToolbarKeypad.vue'

const emit = defineEmits<{
  number: [value: string]
  delete: []
  clear: []
}>()

// 初始化音效播放
const { playDigitSound, dispose } = useAppSound()

// 使用鍵盤佈局管理
const { currentLayout, isLayoutReversed } = useKeypadLayout()

// 主題
const { isDarkMode } = useTheme()

// 容器背景色
const secondaryBgColor = computed(() =>
  getColor(themeColors.secondary, isDarkMode.value),
)

// 用於觸發重新渲染的 key
const layoutKey = ref(0)

// 監聽佈局變化，更新 key 以觸發完整重新渲染
watch(isLayoutReversed, () => {
  layoutKey.value++
})

// 組件銷毀時釋放播放器資源
onUnmounted(() => {
  dispose()
})

// 處理鍵盤按鍵
function onKeyPress(key: string) {
  if (key === 'C') {
    emit('clear')
  } else if (key === '⌫') {
    emit('delete')
  } else {
    // 播放音效（非同步，不阻塞 UI）
    const digit = parseInt(key, 10)
    if (!isNaN(digit)) {
      playDigitSound(digit) // 不使用 await，讓音效在背景播放
    }
    emit('number', key)
  }
}

// 按鍵背景色
function getKeyBgColor(key: string): string {
  if (key === 'C') {
    return getButtonColors(themeColors.keyClear, isDarkMode.value).bg
  } else if (key === '⌫') {
    return getButtonColors(themeColors.keyDelete, isDarkMode.value).bg
  }
  return getButtonColors(themeColors.keyNormal, isDarkMode.value).bg
}

// 按鍵文字色
function getKeyTextColor(key: string): string {
  if (key === 'C') {
    return getButtonColors(themeColors.keyClear, isDarkMode.value).text
  } else if (key === '⌫') {
    return getButtonColors(themeColors.keyDelete, isDarkMode.value).text
  }
  return getButtonColors(themeColors.keyNormal, isDarkMode.value).text
}
</script>

<template>
  <GridLayout
    rows="auto, auto, auto, auto, auto"
    columns="*, *, *"
    class="p-2"
    :backgroundColor="secondaryBgColor"
  >
    <!-- 功能列 -->
    <ToolbarKeypad row="0" colSpan="3" />

    <!-- 數字鍵盤 -->
    <Button
      v-for="(key, keyIndex) in currentLayout.flat()"
      :key="`${layoutKey}-${key}`"
      :row="Math.floor(keyIndex / 3) + 1"
      :col="keyIndex % 3"
      :text="key"
      @tap="onKeyPress(key)"
      class="m-1 p-4 text-2xl font-bold rounded-lg"
      :backgroundColor="getKeyBgColor(key)"
      :color="getKeyTextColor(key)"
    />
  </GridLayout>
</template>
