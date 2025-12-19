<script lang="ts" setup>
// 九宮格數字鍵盤組件

const emit = defineEmits<{
  number: [value: string];
  delete: [];
  clear: [];
}>();

// 九宮格數字鍵盤配置
const keypadRows = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["C", "0", "⌫"],
];

// 處理鍵盤按鍵
function onKeyPress(key: string) {
  if (key === "C") {
    emit("clear");
  } else if (key === "⌫") {
    emit("delete");
  } else {
    emit("number", key);
  }
}

// 取得按鍵樣式
function getKeyClass(key: string): string {
  if (key === "C") {
    return "bg-red-500 text-white";
  } else if (key === "⌫") {
    return "bg-orange-500 text-white";
  }
  return "bg-white dark:bg-slate-600 text-slate-800 dark:text-white";
}
</script>

<template>
  <GridLayout rows="auto, auto, auto, auto" columns="*, *, *" class="bg-slate-200 dark:bg-slate-700 p-2">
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
