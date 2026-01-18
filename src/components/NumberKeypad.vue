<script lang="ts" setup>
// 九宮格數字鍵盤組件
import { onUnmounted } from 'nativescript-vue'
import { useKeypadSound } from '../composables/useKeypadSound'

const emit = defineEmits<{
  number: [value: string]
  delete: []
  clear: []
}>()

// 初始化音效播放
const { playDigitSound, dispose } = useKeypadSound()

// 組件銷毀時釋放播放器資源
onUnmounted(() => {
  dispose()
})

// 九宮格數字鍵盤配置
const keypadRows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['C', '0', '⌫'],
]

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
    rows="auto, auto, auto, auto"
    columns="*, *, *"
    class="p-2 theme-bg-secondary"
  >
    <Button
      v-for="(key, keyIndex) in keypadRows.flat()"
      :key="keyIndex"
      :row="Math.floor(keyIndex / 3)"
      :col="keyIndex % 3"
      :text="key"
      @tap="onKeyPress(key)"
      class="m-1 p-4 text-2xl font-bold rounded-lg"
      :class="getKeyClass(key)"
    />
  </GridLayout>
</template>
