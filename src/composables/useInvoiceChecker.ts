import { useWinningNumbers } from './useWinningNumbers'
import type { InvoiceDigits } from '../../types/invoice'
import type { WinningPeriod } from '../../types/winning-numbers'

/**
 * 中獎資訊
 */
export interface WinningMatch {
  prize: '特別獎' | '特獎' | '頭獎' | '增頒六獎'

  // 完整的8碼或3碼號碼
  fullNumber: string

  // 獎金金額文字
  prizeAmount: string

  // 是否需要全碼比對（特別獎/特獎）
  needsFullMatch?: boolean
}

/**
 * 對獎結果
 */
export interface CheckResult {
  hasWon: boolean
  matches: WinningMatch[]
}

/**
 * 發票對獎 Composable
 */
export function useInvoiceChecker() {
  /**
   * 檢查發票末三碼是否中獎
   * @param digits 輸入的三個數字
   * @param periods (可選) 開獎號碼資料，若未提供則自動從 useWinningNumbers 取得
   * @returns 對獎結果
   */
  function checkInvoice(
    digits: InvoiceDigits,
    periods?: WinningPeriod[],
  ): CheckResult {
    const matches: WinningMatch[] = []

    // 檢查輸入是否完整（三個數字都有值）
    if (digits.length !== 3 || digits.some(d => d === undefined)) {
      return { hasWon: false, matches: [] }
    }

    // 決定使用的開獎號碼資料
    let targetPeriods = periods
    if (!targetPeriods) {
      // 嘗試自行獲取
      const { winningNumbers } = useWinningNumbers()
      targetPeriods = winningNumbers.value
    }

    // 檢查是否有開獎號碼資料
    console.log('[useInvoiceChecker] 開獎號碼長度:', targetPeriods.length)
    if (targetPeriods.length === 0) {
      console.warn('[useInvoiceChecker] 無開獎號碼資料，無法對獎')
      return { hasWon: false, matches: [] }
    }

    // 取得最新期開獎號碼
    const latestPeriod = targetPeriods[0]
    console.log('[useInvoiceChecker] 最新期:', latestPeriod.months)

    // 將輸入的三個數字轉為字串（補零至三位數）
    const inputLastThree = digits
      .map(d => String(d))
      .join('')
      .padStart(3, '0')

    // 1. 檢查特別獎末三碼
    if (latestPeriod.specialPrize) {
      const lastThree = latestPeriod.specialPrize.slice(-3)
      if (lastThree === inputLastThree) {
        matches.push({
          prize: '特別獎',
          fullNumber: latestPeriod.specialPrize,
          prizeAmount: '1000萬元',
          needsFullMatch: true,
        })
      }
    }

    // 2. 檢查特獎末三碼
    if (latestPeriod.grandPrize) {
      const lastThree = latestPeriod.grandPrize.slice(-3)
      if (lastThree === inputLastThree) {
        matches.push({
          prize: '特獎',
          fullNumber: latestPeriod.grandPrize,
          prizeAmount: '200萬元',
          needsFullMatch: true,
        })
      }
    }

    // 3. 檢查頭獎末三碼（可能有3組）
    if (latestPeriod.firstPrize && latestPeriod.firstPrize.length > 0) {
      latestPeriod.firstPrize.forEach(prizeNumber => {
        const lastThree = prizeNumber.slice(-3)
        if (lastThree === inputLastThree) {
          matches.push({
            prize: '頭獎',
            fullNumber: prizeNumber,
            prizeAmount: '20萬元',
            needsFullMatch: false,
          })
        }
      })
    }

    // 4. 檢查增頒六獎（完整三碼比對）
    if (
      latestPeriod.additionalSixthPrize &&
      latestPeriod.additionalSixthPrize.length > 0
    ) {
      latestPeriod.additionalSixthPrize.forEach(prizeNumber => {
        if (prizeNumber === inputLastThree) {
          matches.push({
            prize: '增頒六獎',
            fullNumber: prizeNumber,
            prizeAmount: '200元',
            needsFullMatch: false,
          })
        }
      })
    }

    return {
      hasWon: matches.length > 0,
      matches,
    }
  }

  return {
    checkInvoice,
  }
}
