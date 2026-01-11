<script lang="ts" setup>
import { Dialogs, isAndroid } from '@nativescript/core'
import { APP_NAME, URLS } from '../constants'
import { useTheme } from '../theme'
import { useInAppBrowser } from '../composables/useInAppBrowser'
import { useAppVersion } from '../composables/useAppVersion'

// 使用全域主題狀態
const { isDarkMode, toggleTheme } = useTheme()

const { openUrl } = useInAppBrowser()
const { getVersionInfo } = useAppVersion()

// 選單選項
const MENU_OPTIONS = {
  PRIVACY: '隱私條款',
  ABOUT: '關於',
} as const

// 顯示選單
async function showMenu() {
  const currentThemeText = isDarkMode.value
    ? '切換為淺色模式'
    : '切換為深色模式'

  const result = await Dialogs.action({
    title: '選單',
    cancelButtonText: '取消',
    actions: [currentThemeText, MENU_OPTIONS.PRIVACY, MENU_OPTIONS.ABOUT],
  })

  if (result === currentThemeText) {
    toggleTheme()
  } else if (result === MENU_OPTIONS.PRIVACY) {
    showPrivacyPolicy()
  } else if (result === MENU_OPTIONS.ABOUT) {
    showAbout()
  }
}

// 顯示隱私條款
async function showPrivacyPolicy() {
  await openUrl(URLS.PRIVACY_POLICY, {
    isDarkMode: isDarkMode.value,
  })
}

// 顯示關於
function showAbout() {
  const versionInfo = getVersionInfo()
  Dialogs.alert({
    title: '關於',
    message: `${APP_NAME}\n\n版本：${versionInfo.version}\n建置號：${versionInfo.buildNumber}\n平台：${versionInfo.platform}\n\n台灣發票對獎工具，快速比對發票末三碼。`,
    okButtonText: '確定',
  })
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
