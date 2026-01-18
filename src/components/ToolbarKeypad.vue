<script lang="ts" setup>
import { computed } from 'nativescript-vue'
import { useAudioControl } from '../composables/useAudioControl'
import { useKeypadLayout } from '../keypad'

// 音效管理
const { isMuted, toggleSound, showAudioVersionSelector } = useAudioControl()

// 鍵盤佈局管理
const { isLayoutReversed, toggleLayout } = useKeypadLayout()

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
      class="m-1 p-2 text-2xl font-bold rounded-lg toolbar-btn"
    />

    <!-- 語言選擇 -->
    <Button
      col="1"
      text="語"
      @tap="showAudioVersionSelector"
      class="m-1 p-2 text-2xl font-bold rounded-lg toolbar-btn"
    />

    <!-- 鍵盤排序 -->
    <Button
      col="2"
      :text="layoutIcon"
      @tap="toggleLayout"
      class="m-1 p-2 text-2xl font-bold rounded-lg toolbar-btn"
    />
  </GridLayout>
</template>
