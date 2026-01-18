import { type Ref } from 'nativescript-vue'
import { Dialogs } from '@nativescript/core'
import { useWinningNumbers } from './useWinningNumbers'
import type { WinningPeriod } from '../../types/winning-numbers'

export function useWinningNumbersUI() {
  const {
    winningNumbers: globalWinningNumbers,
    isLoading,
    error,
    updateWinningNumbers,
    currentPeriodIndex: globalCurrentPeriodIndex,
  } = useWinningNumbers()

  // 格式化開獎號碼訊息
  function formatWinningNumbersMessage(
    winningNumbersRef?: Ref<WinningPeriod[]>,
    currentIndexRef?: Ref<number>,
  ): string {
    if (isLoading.value) {
      return '載入中...'
    }

    if (error.value) {
      return `錯誤：${error.value}`
    }

    const periods = winningNumbersRef
      ? winningNumbersRef.value
      : globalWinningNumbers.value
    if (periods.length === 0) {
      return '暫無開獎號碼資料'
    }

    const currentIndex = currentIndexRef
      ? currentIndexRef.value
      : globalCurrentPeriodIndex.value
    const period = periods[currentIndex]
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
  async function showWinningNumbersDialog(options?: {
    winningNumbers?: Ref<WinningPeriod[]>
    currentPeriodIndex?: Ref<number>
  }) {
    let keepShowing = true
    while (keepShowing) {
      const message = formatWinningNumbersMessage(
        options?.winningNumbers,
        options?.currentPeriodIndex,
      )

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
      const periods = options?.winningNumbers
        ? options.winningNumbers.value
        : globalWinningNumbers.value
      const currentIndex = options?.currentPeriodIndex
        ? options.currentPeriodIndex.value
        : globalCurrentPeriodIndex.value

      let switchOption = ''
      if (!isLoading.value && !error.value && periods.length > 1) {
        const otherPeriodIndex = currentIndex === 0 ? 1 : 0
        const otherPeriod = periods[otherPeriodIndex]
        if (otherPeriod) {
          switchOption = ActionTypes.SWITCH_PERIOD(otherPeriod.months)
          actions.push(switchOption)
        }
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
        const newIndex = currentIndex === 0 ? 1 : 0
        if (options?.currentPeriodIndex) {
          options.currentPeriodIndex.value = newIndex
        } else {
          globalCurrentPeriodIndex.value = newIndex
        }
        // 繼續顯示對話框
      } else {
        // 關閉或取消
        keepShowing = false
      }
    }
  }

  return {
    showWinningNumbersDialog,
  }
}
