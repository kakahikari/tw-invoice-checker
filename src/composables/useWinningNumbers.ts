import { ref, computed } from 'nativescript-vue'
import { ApplicationSettings, Http } from '@nativescript/core'
import type {
  WinningNumbersApiResponse,
  WinningNumbersData,
  WinningPeriod,
} from '../../types/winning-numbers'
import { STORAGE_KEYS, URLS } from '../constants'

// 全域狀態：開獎號碼資料（最新兩期）
const winningNumbers = ref<WinningPeriod[]>([])

// 全域狀態：是否正在載入中
const isLoading = ref(false)

// 全域狀態：錯誤訊息
const error = ref<string | null>(null)

// 全域狀態：更新時間
const updateTime = ref<string | null>(null)

// 全域狀態：當前選中的期數索引（0 = 最新期）
const currentPeriodIndex = ref(0)

/**
 * 格式化的更新日期（YYYY/MM/DD）
 */
const formattedUpdateDate = computed(() => {
  if (!updateTime.value) {
    return null
  }
  try {
    const date = new Date(updateTime.value)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}/${month}/${day}`
  } catch (err) {
    console.error('格式化日期失敗:', err)
    return null
  }
})

/**
 * 從本地儲存讀取開獎號碼資料
 */
function loadFromLocal(): WinningNumbersData | null {
  try {
    const jsonString = ApplicationSettings.getString(
      STORAGE_KEYS.WINNING_NUMBERS,
    )
    if (!jsonString) {
      return null
    }
    return JSON.parse(jsonString) as WinningNumbersData
  } catch (err) {
    console.error('讀取本地開獎號碼資料失敗:', err)
    return null
  }
}

/**
 * 儲存開獎號碼資料到本地
 */
function saveToLocal(data: WinningNumbersData): void {
  try {
    const jsonString = JSON.stringify(data)
    ApplicationSettings.setString(STORAGE_KEYS.WINNING_NUMBERS, jsonString)
    console.log('開獎號碼資料已儲存到本地')
  } catch (err) {
    console.error('儲存開獎號碼資料失敗:', err)
  }
}

/**
 * 從遠端 API 獲取開獎號碼資料
 */
async function fetchFromRemote(): Promise<WinningNumbersApiResponse | null> {
  try {
    const response = await Http.getJSON<WinningNumbersApiResponse>(
      URLS.WINNING_NUMBERS,
    )
    return response
  } catch (err) {
    console.error('從遠端獲取開獎號碼失敗:', err)
    throw new Error('無法連接到伺服器，請檢查網路連線')
  }
}

/**
 * 更新開獎號碼資料
 * @param forceUpdate 是否強制更新（手動觸發時使用）
 * @returns 更新結果 { success: 是否成功, updated: 是否有更新資料, message: 訊息 }
 */
async function updateWinningNumbers(
  forceUpdate = false,
): Promise<{ success: boolean; updated: boolean; message: string }> {
  if (isLoading.value) {
    console.log('正在載入中，跳過此次更新')
    return { success: false, updated: false, message: '正在載入中' }
  }

  isLoading.value = true
  error.value = null

  try {
    // 讀取本地資料
    const localData = loadFromLocal()

    // 從遠端獲取最新資料
    console.log('開始從遠端獲取開獎號碼...')
    const remoteData = await fetchFromRemote()
    console.log('遠端資料:', remoteData ? '成功取得' : '失敗')

    if (!remoteData) {
      throw new Error('遠端資料格式錯誤')
    }

    // 比較更新時間
    const remoteUpdateTime = new Date(remoteData.updateTime).getTime()
    const localUpdateTime = localData
      ? new Date(localData.updateTime).getTime()
      : 0

    // 檢查是否需要更新：本地無資料或遠端資料較新
    const needsUpdate = !localData || remoteUpdateTime > localUpdateTime
    const hasDataChanged = needsUpdate // 只有在需要更新時才算資料有變化

    console.log('時間比對:', {
      本地時間: localData?.updateTime || '無',
      遠端時間: remoteData.updateTime,
      需要更新: needsUpdate,
    })

    // 如果需要更新或強制更新（強制更新時仍需檢查是否真的有資料變化）
    if (forceUpdate || needsUpdate) {
      // 只保存最新兩期
      const latestTwoPeriods = remoteData.periods.slice(0, 2)

      const dataToSave: WinningNumbersData = {
        updateTime: remoteData.updateTime,
        periods: latestTwoPeriods,
      }

      // 儲存到本地
      saveToLocal(dataToSave)

      // 更新全域狀態
      winningNumbers.value = latestTwoPeriods
      updateTime.value = remoteData.updateTime

      if (hasDataChanged) {
        console.log(`開獎號碼已更新，更新時間：${remoteData.updateTime}`)
      } else {
        console.log(
          `重新載入開獎號碼（強制更新），更新時間：${remoteData.updateTime}`,
        )
      }

      if (latestTwoPeriods.length > 0) {
        console.log('開獎資料:')
        latestTwoPeriods.forEach((period, index) => {
          console.log(
            `  [${index}] ${period.months} - 特獎:${period.specialPrize} 大獎:${period.grandPrize}`,
          )
        })
      }

      return {
        success: true,
        updated: hasDataChanged,
        message: hasDataChanged ? '開獎號碼已更新' : '已是最新資料',
      }
    } else {
      // 使用本地資料
      winningNumbers.value = localData.periods
      updateTime.value = localData.updateTime
      console.log('使用本地開獎號碼資料')
      if (localData.periods.length > 0) {
        console.log('開獎資料:')
        localData.periods.forEach((period, index) => {
          console.log(
            `  [${index}] ${period.months} - 特獎:${period.specialPrize} 大獎:${period.grandPrize}`,
          )
        })
      }

      return { success: true, updated: false, message: '已是最新資料' }
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : '更新失敗'
    console.error('更新開獎號碼時發生錯誤:', err)

    // 如果更新失敗且本地有資料，則使用本地資料
    const localData = loadFromLocal()
    if (localData) {
      winningNumbers.value = localData.periods
      updateTime.value = localData.updateTime
      console.log('更新失敗，使用本地快取資料')
      return {
        success: false,
        updated: false,
        message: '更新失敗，使用本地資料',
      }
    }

    return {
      success: false,
      updated: false,
      message: error.value || '更新失敗',
    }
  } finally {
    isLoading.value = false
  }
}

/**
 * 初始化開獎號碼資料（應用啟動時呼叫）
 */
async function initWinningNumbers(): Promise<void> {
  const localData = loadFromLocal()
  if (localData) {
    winningNumbers.value = localData.periods
    updateTime.value = localData.updateTime
    console.log('已載入本地開獎號碼資料')
  }

  await updateWinningNumbers()
}

/**
 * 開獎號碼管理 composable
 */
export function useWinningNumbers() {
  return {
    winningNumbers,
    isLoading,
    error,
    formattedUpdateDate,
    currentPeriodIndex,
    updateWinningNumbers,
    initWinningNumbers,
  }
}
