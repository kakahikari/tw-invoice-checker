<script lang="ts" setup>
import { Dialogs, isAndroid } from '@nativescript/core'
import { APP_NAME, URLS, AUDIO_VERSIONS } from '../constants'
import { useTheme } from '../theme'
import { useAudioControl } from '../composables/useAudioControl'
import { useInAppBrowser } from '../composables/useInAppBrowser'
import { useAppVersion } from '../composables/useAppVersion'
import { useWinningNumbers } from '../composables/useWinningNumbers'

// 使用全域主題狀態
const { isDarkMode, toggleTheme } = useTheme()

// 使用音效控制 Composable
const { currentAudioVersion, isMuted, toggleSound, showAudioVersionSelector } =
  useAudioControl()

const { openUrl } = useInAppBrowser()
const { getVersionInfo } = useAppVersion()
const {
  winningNumbers,
  isLoading,
  error,
  updateWinningNumbers,
  currentPeriodIndex,
} = useWinningNumbers()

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
    await showWinningNumbers()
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

// 格式化開獎號碼訊息
function formatWinningNumbersMessage(): string {
  if (isLoading.value) {
    return '載入中...'
  }

  if (error.value) {
    return `錯誤：${error.value}`
  }

  if (winningNumbers.value.length === 0) {
    return '暫無開獎號碼資料'
  }

  const period = winningNumbers.value[currentPeriodIndex.value]
  if (!period) {
    return '暫無開獎號碼資料'
  }

  let message = `${period.months}\n`
  message += `兌獎期限：${period.redemptionDate}\n\n`
  message += `特別獎：${period.specialPrize}\n`
  message += `特獎：${period.grandPrize}\n\n`
  message += `頭獎：\n`
  period.firstPrize.forEach(prize => {
    message += `  ${prize}\n`
  })

  if (period.additionalSixthPrize.length > 0) {
    message += `\n增頒六獎：\n`
    period.additionalSixthPrize.forEach(prize => {
      message += `  ${prize}\n`
    })
  }

  return message
}

// 顯示開獎號碼
async function showWinningNumbers() {
  let keepShowing = true
  while (keepShowing) {
    const message = formatWinningNumbersMessage()

    const ActionTypes = {
      UPDATE: '嘗試更新',
      CLOSE: '關閉',
      SWITCH_PERIOD: (period: string) => `切換至 ${period}`,
    }

    // 根據資料狀態決定顯示的按鈕
    const actions: string[] = []

    // 永遠顯示更新按鈕
    if (!isLoading.value) {
      actions.push(ActionTypes.UPDATE)
    }

    // 如果有兩期資料，顯示切換按鈕
    let switchOption = ''
    if (!isLoading.value && !error.value && winningNumbers.value.length > 1) {
      const otherPeriodIndex = currentPeriodIndex.value === 0 ? 1 : 0
      const otherPeriod = winningNumbers.value[otherPeriodIndex]
      switchOption = ActionTypes.SWITCH_PERIOD(otherPeriod.months)
      actions.push(switchOption)
    }

    actions.push(ActionTypes.CLOSE)

    const result = await Dialogs.action({
      title: '開獎號碼',
      message,
      cancelButtonText: '取消',
      actions,
    })

    if (result === ActionTypes.UPDATE) {
      // 執行更新
      const updateResult = await updateWinningNumbers(true)

      // 顯示更新結果提示
      if (updateResult.success) {
        await Dialogs.alert({
          title: updateResult.updated ? '更新成功' : '開獎號碼已是最新',
          message: updateResult.message,
          okButtonText: '確定',
        })
      }
      // 繼續顯示對話框
    } else if (switchOption && result === switchOption) {
      // 切換期數
      currentPeriodIndex.value = currentPeriodIndex.value === 0 ? 1 : 0
      // 繼續顯示對話框
    } else {
      // 關閉或取消
      keepShowing = false
    }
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
