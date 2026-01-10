<script lang="ts" setup>
import { ref } from "nativescript-vue";
import { Dialogs, Application, isAndroid } from "@nativescript/core";
import { APP_NAME } from "../constants";

// 選單選項
const MENU_OPTIONS = {
  TOGGLE_THEME: "切換深色/淺色模式",
  PRIVACY: "隱私條款",
  ABOUT: "關於",
} as const;

// 深色模式狀態
const isDarkMode = ref(Application.systemAppearance() === "dark");

// 顯示選單
async function showMenu() {
  const currentThemeText = isDarkMode.value
    ? "切換為淺色模式"
    : "切換為深色模式";

  const result = await Dialogs.action({
    title: "選單",
    cancelButtonText: "取消",
    actions: [currentThemeText, MENU_OPTIONS.PRIVACY, MENU_OPTIONS.ABOUT],
  });

  if (result === currentThemeText) {
    toggleTheme();
  } else if (result === MENU_OPTIONS.PRIVACY) {
    showPrivacyPolicy();
  } else if (result === MENU_OPTIONS.ABOUT) {
    showAbout();
  }
}

// 切換深色/淺色模式
function toggleTheme() {
  isDarkMode.value = !isDarkMode.value;
  // TODO: 實作實際的主題切換邏輯
  Dialogs.alert({
    title: "主題切換",
    message: isDarkMode.value ? "已切換為深色模式" : "已切換為淺色模式",
    okButtonText: "確定",
  });
}

// 顯示隱私條款
function showPrivacyPolicy() {
  Dialogs.alert({
    title: "隱私條款",
    message:
      "本應用程式不會收集或儲存任何個人資料。所有發票資料僅在本機處理，不會上傳至任何伺服器。",
    okButtonText: "確定",
  });
}

// 顯示關於
function showAbout() {
  Dialogs.alert({
    title: "關於",
    message: `${APP_NAME}\n\n版本：1.0.0\n\n台灣發票對獎工具，快速比對發票末三碼。`,
    okButtonText: "確定",
  });
}
</script>

<template>
  <!-- 分開處理平台 (nativescript-vue#1052) -->
  <ActionItem v-if="isAndroid" android.position="actionBar" @tap="showMenu">
    <Label text="⋮" class="text-center text-white text-2xl" />
  </ActionItem>
  <ActionItem v-else ios.position="right" @tap="showMenu">
    <Label text="⋮" class="text-center text-white text-2xl" />
  </ActionItem>
</template>
