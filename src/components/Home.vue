<script lang="ts" setup>
import { ref, computed } from "nativescript-vue";
import { APP_NAME } from "../constants";
import NumberKeypad from "./NumberKeypad.vue";
import AppMenu from "./AppMenu.vue";
import type { InvoiceDigits } from "../../types/invoice";

const inputNumbers = ref<InvoiceDigits>([]);

// 處理數字輸入
function onNumberPress(value: string) {
  const current = inputNumbers.value;
  const digit = parseInt(value, 10);
  if (current.length === 0) {
    inputNumbers.value = [digit];
  } else if (current.length === 1) {
    inputNumbers.value = [current[0], digit];
  } else if (current.length === 2) {
    inputNumbers.value = [current[0], current[1], digit];
  }
}

// 處理刪除
function onDeletePress() {
  const current = inputNumbers.value;
  if (current.length === 3) {
    inputNumbers.value = [current[0], current[1]];
  } else if (current.length === 2) {
    inputNumbers.value = [current[0]];
  } else {
    inputNumbers.value = [];
  }
}

// 處理清除
function onClearPress() {
  inputNumbers.value = [];
}

// 顯示用字串（佔位符格式）
const displayText = computed(() => {
  const digits = inputNumbers.value;
  return [
    digits[0] ?? "_",
    digits[1] ?? "_",
    digits[2] ?? "_",
  ].join(" ");
});
</script>

<template>
  <Frame>
    <Page class="bg-[#251353]" statusBarStyle="light">
      <ActionBar>
        <Label :text="APP_NAME" class="font-bold text-lg text-white" />
        <AppMenu />
      </ActionBar>
      <GridLayout rows="auto, *">
        <Label
          class="text-7xl align-middle text-center text-white font-bold"
          :text="displayText"
        ></Label>
        <GridLayout row="1" rows="*,auto,*" class="gradient-purple p-6">
          <NumberKeypad
            row="3"
            @number="onNumberPress"
            @delete="onDeletePress"
            @clear="onClearPress"
          />
        </GridLayout>
      </GridLayout>
    </Page>
  </Frame>
</template>
