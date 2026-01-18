<script lang="ts" setup>
// 九宮格數字鍵盤組件
import { onUnmounted, ref, watch } from 'nativescript-vue'
import { useAppSound } from '../composables/useAppSound'
import { useKeypadLayout } from '../keypad'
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

// 取得按鍵 CSS class
function getKeyClass(key: string): string {
  if (key === 'C') {
    return 'key-clear'
  } else if (key === '⌫') {
    return 'key-delete'
  }
  return 'key-normal'
}
</script>

<template>
  <GridLayout
    rows="auto, auto, auto, auto, auto"
    columns="*, *, *"
    class="p-2 theme-bg-secondary"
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
      :class="getKeyClass(key)"
    />
  </GridLayout>
</template>
