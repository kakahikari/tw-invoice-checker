<script lang="ts" setup>
import { computed } from 'nativescript-vue'
import { useAudioControl } from '../composables/useAudioControl'
import { useKeypadLayout } from '../keypad'
import { useTheme } from '../theme'
import { themeColors, getButtonColors } from '../colors'

// 音效管理
const { isMuted, toggleSound, showAudioVersionSelector } = useAudioControl()

// 鍵盤佈局管理
const { isLayoutReversed, toggleLayout } = useKeypadLayout()

// 主題
const { isDarkMode } = useTheme()

// 功能列按鈕顏色
const toolbarBgColor = computed(
  () => getButtonColors(themeColors.toolbar, isDarkMode.value).bg,
)
const toolbarTextColor = computed(
  () => getButtonColors(themeColors.toolbar, isDarkMode.value).text,
)

// 音效是否開啟
const isSoundEnabled = computed(() => !isMuted.value)

// 音效圖示
const soundIcon = computed(() => (isSoundEnabled.value ? '♪' : '✕'))

// 佈局圖示
const layoutIcon = computed(() => (isLayoutReversed.value ? '↓' : '↑'))
</script>

<template>
  <GridLayout columns="*, *, *" class="p-1 mb-2">
    <!-- 音效開關 -->
    <Button
      col="0"
      :text="soundIcon"
      @tap="toggleSound"
      class="m-1 p-2 text-2xl font-bold rounded-lg"
      :backgroundColor="toolbarBgColor"
      :color="toolbarTextColor"
    />

    <!-- 語言選擇 -->
    <Button
      col="1"
      text="語"
      @tap="showAudioVersionSelector"
      class="m-1 p-2 text-2xl font-bold rounded-lg"
      :backgroundColor="toolbarBgColor"
      :color="toolbarTextColor"
    />

    <!-- 鍵盤排序 -->
    <Button
      col="2"
      :text="layoutIcon"
      @tap="toggleLayout"
      class="m-1 p-2 text-2xl font-bold rounded-lg"
      :backgroundColor="toolbarBgColor"
      :color="toolbarTextColor"
    />
  </GridLayout>
</template>
