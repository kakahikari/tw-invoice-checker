<script lang="ts" setup>
import { $navigateTo } from 'nativescript-vue'
import { Dialogs, isAndroid } from '@nativescript/core'
import { APP_NAME, URLS, AUDIO_VERSIONS } from '../constants'
import { useTheme } from '../theme'
import { useAudioControl } from '../composables/useAudioControl'
import { useInAppBrowser } from '../composables/useInAppBrowser'
import { useAppVersion } from '../composables/useAppVersion'
import { useWinningNumbers } from '../composables/useWinningNumbers'
import WinningNumbersPage from './WinningNumbersPage.vue'

// 使用全域主題狀態
const { isDarkMode, toggleTheme } = useTheme()

// 使用音效控制 Composable
const { currentAudioVersion, isMuted, toggleSound, showAudioVersionSelector } =
  useAudioControl()

const { openUrl } = useInAppBrowser()
const { getVersionInfo } = useAppVersion()
const { currentPeriodIndex } = useWinningNumbers()

// 選單選項
const MENU_OPTIONS = {
  WINNING_NUMBERS: '開獎號碼',
  PRIVACY: '隱私條款',
  ABOUT: '關於',
} as const

// 顯示選單
async function showMenu() {
  const currentThemeText = isDarkMode.value
    ? '切換為淺色模式'
    : '切換為深色模式'

  // 判斷音效是否開啟
  const isSoundEnabled = !isMuted.value
  const soundToggleText = isSoundEnabled ? '聲音開關：開啟' : '聲音開關：關閉'

  // 取得當前語音版本名稱
  const currentLabel =
    AUDIO_VERSIONS.find(v => v.value === currentAudioVersion.value)?.label ||
    '選擇音效'

  const audioVersionText = `切換音效${isSoundEnabled ? '：' + currentLabel : ''}`

  const result = await Dialogs.action({
    title: '選單',
    cancelButtonText: '取消',
    actions: [
      MENU_OPTIONS.WINNING_NUMBERS,
      currentThemeText,
      soundToggleText,
      audioVersionText,
      MENU_OPTIONS.PRIVACY,
      MENU_OPTIONS.ABOUT,
    ],
  })

  if (result === MENU_OPTIONS.WINNING_NUMBERS) {
    $navigateTo(WinningNumbersPage, {
      props: {
        initialPeriodIndex: currentPeriodIndex.value,
      },
    })
  } else if (result === currentThemeText) {
    toggleTheme()
  } else if (result === soundToggleText) {
    toggleSound()
  } else if (result === audioVersionText) {
    await showAudioVersionSelector()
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
    message: `${APP_NAME}\n\n版本：${versionInfo.version}\n建置號：${versionInfo.buildNumber}\n平台：${versionInfo.platform}\n\n發票來對喔是一款專為台灣民眾設計的發票對獎工具，支援國/台語語音播報，讓您快速完成對獎，不再錯過任何中獎機會！`,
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
