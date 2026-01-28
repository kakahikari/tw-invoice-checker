<script lang="ts" setup>
import { ref, computed, nextTick, $navigateTo } from 'nativescript-vue'
import { Dialogs } from '@nativescript/core'
import { APP_NAME } from '../constants'
import { themeColors, getColor, getButtonColors } from '../colors'
import NumberKeypad from './NumberKeypad.vue'
import AppMenu from './AppMenu.vue'
import WinningNumbersPage from './WinningNumbersPage.vue'
import type { InvoiceDigits } from '../../types/invoice'
import { useTheme } from '../theme'
import { useWinningNumbers } from '../composables/useWinningNumbers'
import {
  useInvoiceChecker,
  type WinningMatch,
} from '../composables/useInvoiceChecker'
import { useAppSound } from '../composables/useAppSound'
import { Haptics, HapticNotificationType } from '@nativescript/haptics'

// 使用全域主題狀態
const { isDarkMode } = useTheme()

// 初始化開獎號碼資料
const {
  initWinningNumbers,
  formattedUpdateDate,
  winningNumbers,
  currentPeriodIndex: selectedPeriodIndex,
} = useWinningNumbers()
initWinningNumbers().catch(err => {
  console.error('[Home] 初始化開獎號碼失敗:', err)
})

// 處理開啟開獎號碼頁面
function onShowWinningNumbersRequest() {
  $navigateTo(WinningNumbersPage, {
    props: {
      initialPeriodIndex: selectedPeriodIndex.value,
    },
  })
}

// 初始化對獎功能
const { checkInvoice } = useInvoiceChecker()

// 初始化音效播放
const { playWinSound, playLoseSound } = useAppSound()

const inputNumbers = ref<InvoiceDigits>([])
// 防止重複觸發對獎的標記
const isChecking = ref(false)

// 當前期數
const currentPeriod = computed(() => {
  if (!winningNumbers.value || winningNumbers.value.length === 0) return null
  return winningNumbers.value[selectedPeriodIndex.value]
})

// 顯示的月份文字
const currentMonths = computed(() => {
  return currentPeriod.value?.months || '載入中...'
})

// 是否可以切換期數
const canTogglePeriod = computed(() => {
  return winningNumbers.value && winningNumbers.value.length > 1
})

// 切換期數
function togglePeriod() {
  if (canTogglePeriod.value) {
    // 如果是 0 就變 1，是 1 就變 0
    selectedPeriodIndex.value = selectedPeriodIndex.value === 0 ? 1 : 0
  }
}

// 處理數字輸入
function onNumberPress(value: string) {
  // 如果正在對獎中，忽略輸入
  if (isChecking.value) {
    return
  }

  const current = inputNumbers.value
  const digit = parseInt(value, 10)
  if (current.length === 0) {
    inputNumbers.value = [digit]
  } else if (current.length === 1) {
    inputNumbers.value = [current[0], digit]
  } else if (current.length === 2) {
    // 輸入第三個數字時觸發對獎
    inputNumbers.value = [current[0], current[1], digit]

    // 使用 nextTick 確保 UI 更新後再執行對獎
    nextTick(() => {
      performCheck()
    })
  }
}

// 處理刪除
function onDeletePress() {
  if (isChecking.value) return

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
  if (isChecking.value) return
  inputNumbers.value = []
}

// 顯示中獎對話框
async function showWinningDialog(matches: WinningMatch[]) {
  // 檢查是否有確定中獎的項目（頭獎、增頒六獎）
  const hasConfirmedWin = matches.some(m => !m.needsFullMatch)

  let title = ''
  let message = ''

  if (hasConfirmedWin) {
    title = '恭喜中獎'

    matches.forEach((match, index) => {
      message += `號碼：${match.fullNumber}\n`

      if (match.prize === '頭獎') {
        message += '✨ 快對對看中了幾獎！\n'
        message += '8碼全中：頭獎 20萬元\n'
        message += '末7碼：二獎 4萬元\n'
        message += '末6碼：三獎 1萬元\n'
        message += '末5碼：四獎 4千元\n'
        message += '末4碼：五獎 1千元\n'
        message += '末3碼：六獎 200元\n'
      } else {
        message += '末3碼：六獎 200元\n'
      }

      if (index < matches.length - 1) {
        message += '增頒六獎：200元\n'
      }
    })
  } else {
    title = '張大眼睛看！'

    matches.forEach((match, index) => {
      message += `【${match.prize}】${match.prizeAmount}\n`
      message += `號碼：${match.fullNumber}\n`
      message += '⚠️ 需要全部號碼都相同才是中獎\n'

      if (index < matches.length - 1) {
        message += '\n'
      }
    })
  }

  await Dialogs.alert({
    title,
    message,
    okButtonText: '確定',
  })
}

// 執行對獎檢查
async function performCheck() {
  // 設定檢查中標記，防止重複觸發
  isChecking.value = true
  await new Promise(resolve => setTimeout(resolve, 300))

  try {
    console.log('[Home] 開始對獎，輸入:', inputNumbers.value)

    if (!currentPeriod.value) {
      console.warn('[Home] 無當期開獎號碼資料，無法對獎')
      // 這裡可以選擇顯示錯誤提示
      return
    }

    // 只使用當前選中的期數進行對獎
    const periodsToCheck = [currentPeriod.value]

    console.log('[Home] 對獎期數:', currentPeriod.value.months)

    // 傳入開獎號碼資料
    const result = checkInvoice(inputNumbers.value, periodsToCheck)
    console.log('[Home] 對獎結果:', result)

    if (result.hasWon) {
      playWinSound().catch(e => console.error(e))
      Haptics.notification(HapticNotificationType.SUCCESS)
      await showWinningDialog(result.matches)
    } else {
      playLoseSound().catch(e => console.error(e))
    }
  } catch (error) {
    console.error('[Home] 對獎檢查失敗:', error)
  } finally {
    // 對獎完成後清除輸入
    inputNumbers.value = []
    // 重置檢查標記
    isChecking.value = false
  }
}

// 顯示用字串（佔位符格式）
const displayText = computed(() => {
  const digits = inputNumbers.value
  return [digits[0] ?? '_', digits[1] ?? '_', digits[2] ?? '_'].join(' ')
})

// 主題背景色 (NativeScript 元件必須用 :backgroundColor 屬性)
const primaryBgColor = computed(() =>
  getColor(themeColors.primary, isDarkMode.value),
)
const secondaryBgColor = computed(() =>
  getColor(themeColors.secondary, isDarkMode.value),
)
const actionBarColors = computed(() =>
  getButtonColors(themeColors.actionBar, isDarkMode.value),
)
</script>

<template>
  <Frame>
    <Page
      :class="{ 'ns-dark': isDarkMode }"
      :backgroundColor="primaryBgColor"
      statusBarStyle="light"
    >
      <ActionBar
        :backgroundColor="actionBarColors.bg"
        :color="actionBarColors.text"
      >
        <Label :text="APP_NAME" class="font-bold text-lg text-white" />
        <AppMenu />
      </ActionBar>
      <GridLayout rows="auto, auto, *, 80" :backgroundColor="primaryBgColor">
        <Label
          row="0"
          class="text-7xl align-middle text-center text-white font-bold"
          :text="displayText"
          marginTop="20"
          marginBottom="20"
        ></Label>

        <!-- 期數選擇與顯示 -->
        <GridLayout row="1" class="px-4 pb-2">
          <StackLayout verticalAlignment="center">
            <Label
              text="對獎月份"
              class="text-center text-white opacity-80 text-xs mb-1"
            />
            <StackLayout
              orientation="horizontal"
              horizontalAlignment="center"
              verticalAlignment="center"
            >
              <Label
                :text="currentMonths"
                class="text-center text-white font-bold text-2xl"
                @tap="onShowWinningNumbersRequest"
              />
              <Label
                v-if="canTogglePeriod"
                text="⇄"
                class="text-white font-bold text-2xl ml-2"
                @tap="togglePeriod"
                verticalAlignment="center"
              />
            </StackLayout>
          </StackLayout>
        </GridLayout>

        <GridLayout
          row="2"
          rows="*,auto,*"
          class="p-6"
          :backgroundColor="secondaryBgColor"
        >
          <NumberKeypad
            row="1"
            @number="onNumberPress"
            @delete="onDeletePress"
            @clear="onClearPress"
          ></NumberKeypad>
        </GridLayout>
        <Label
          v-if="formattedUpdateDate"
          row="3"
          verticalAlignment="center"
          :text="`開獎號碼更新日期：${formattedUpdateDate}`"
          class="text-sm text-center text-white opacity-70"
        ></Label>
      </GridLayout>
    </Page>
  </Frame>
</template>
