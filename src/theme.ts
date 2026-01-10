import { ref, watch } from "nativescript-vue";
import { Application, ApplicationSettings } from "@nativescript/core";
import { STORAGE_KEYS } from "./constants";

// 建立全域單例狀態
const isDarkMode = ref(
  ApplicationSettings.hasKey(STORAGE_KEYS.DARK_MODE)
    ? ApplicationSettings.getBoolean(STORAGE_KEYS.DARK_MODE)
    : Application.systemAppearance() === "dark"
);

// 統一處理狀態持久化
watch(isDarkMode, (newValue) => {
  ApplicationSettings.setBoolean(STORAGE_KEYS.DARK_MODE, newValue);
});

export function useTheme() {
  function toggleTheme() {
    isDarkMode.value = !isDarkMode.value;
  }

  return {
    isDarkMode,
    toggleTheme,
  };
}
