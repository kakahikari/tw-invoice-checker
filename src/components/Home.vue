<script lang="ts" setup>
import { ref, computed } from 'nativescript-vue'
import { APP_NAME } from '../constants'
import NumberKeypad from './NumberKeypad.vue'
import AppMenu from './AppMenu.vue'
import type { InvoiceDigits } from '../../types/invoice'
import { useTheme } from '../theme'
import { useWinningNumbers } from '../composables/useWinningNumbers'

// 使用全域主題狀態
const { isDarkMode } = useTheme()

// 初始化開獎號碼資料
const { initWinningNumbers, formattedUpdateDate } = useWinningNumbers()
initWinningNumbers().catch(err => {
  console.error('初始化開獎號碼失敗:', err)
})

const inputNumbers = ref<InvoiceDigits>([])

// 處理數字輸入
function onNumberPress(value: string) {
  const current = inputNumbers.value
  const digit = parseInt(value, 10)
  if (current.length === 0) {
    inputNumbers.value = [digit]
  } else if (current.length === 1) {
    inputNumbers.value = [current[0], digit]
  } else if (current.length === 2) {
    inputNumbers.value = [current[0], current[1], digit]
  }
}

// 處理刪除
function onDeletePress() {
  const current = inputNumbers.value
  if (current.length === 3) {
    inputNumbers.value = [current[0], current[1]]
  } else if (current.length === 2) {
    inputNumbers.value = [current[0]]
  } else {
    inputNumbers.value = []
  }
}

// 處理清除
function onClearPress() {
  inputNumbers.value = []
}

// 顯示用字串（佔位符格式）
const displayText = computed(() => {
  const digits = inputNumbers.value
  return [digits[0] ?? '_', digits[1] ?? '_', digits[2] ?? '_'].join(' ')
})
</script>

<template>
  <Frame>
    <Page
      :class="{ 'ns-dark': isDarkMode }"
      class="theme-bg-primary"
      statusBarStyle="light"
    >
      <ActionBar>
        <Label :text="APP_NAME" class="font-bold text-lg text-white" />
        <AppMenu />
      </ActionBar>
      <GridLayout rows="auto, *, 80" class="theme-bg-primary">
        <Label
          row="0"
          class="text-7xl align-middle text-center text-white font-bold"
          :text="displayText"
        ></Label>
        <GridLayout row="1" rows="*,auto,*" class="p-6 theme-bg-secondary">
          <NumberKeypad
            row="1"
            @number="onNumberPress"
            @delete="onDeletePress"
            @clear="onClearPress"
          ></NumberKeypad>
        </GridLayout>
        <Label
          v-if="formattedUpdateDate"
          row="2"
          verticalAlignment="center"
          :text="`開獎號碼更新日期：${formattedUpdateDate}`"
          class="text-sm text-center text-white opacity-70"
        ></Label>
      </GridLayout>
    </Page>
  </Frame>
</template>
