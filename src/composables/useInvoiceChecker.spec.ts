import { describe, it, expect } from 'vitest'
import { useInvoiceChecker } from './useInvoiceChecker'
import type { WinningPeriod } from '../../types/winning-numbers'
import type { InvoiceDigits } from '../../types/invoice'

describe('useInvoiceChecker', () => {
  const { checkInvoice } = useInvoiceChecker()

  // 測試用的開獎號碼資料
  const mockWinningPeriod: WinningPeriod = {
    period: '113000006',
    months: '113年11-12月',
    year: '113',
    redemptionDate: '114年3月5日',
    specialPrize: '12345678',
    grandPrize: '87654321',
    firstPrize: ['11122233', '44455566', '77788899'],
    additionalSixthPrize: ['123', '456', '789'],
  }

  describe('輸入驗證', () => {
    it('應該拒絕不完整的輸入（少於3個數字）', () => {
      const result = checkInvoice([1, 2] as InvoiceDigits, [mockWinningPeriod])
      expect(result.hasWon).toBe(false)
      expect(result.matches).toHaveLength(0)
    })

    it('應該拒絕包含 undefined 的輸入', () => {
      const result = checkInvoice([1, 2, undefined] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result.hasWon).toBe(false)
      expect(result.matches).toHaveLength(0)
    })

    it('應該在沒有開獎號碼資料時回傳未中獎', () => {
      const result = checkInvoice([1, 2, 3] as InvoiceDigits, [])
      expect(result.hasWon).toBe(false)
      expect(result.matches).toHaveLength(0)
    })
  })

  describe('特別獎比對', () => {
    it('應該正確比對特別獎末三碼', () => {
      // 特別獎: 12345678, 末三碼: 678
      const result = checkInvoice([6, 7, 8] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(true)
      expect(result.matches).toHaveLength(1)
      expect(result.matches[0]).toEqual({
        prize: '特別獎',
        fullNumber: '12345678',
        prizeAmount: '1000萬元',
        needsFullMatch: true,
      })
    })

    it('應該正確處理補零邏輯（001 vs 1）', () => {
      // 建立末三碼為 001 的特別獎
      const periodWithZero: WinningPeriod = {
        ...mockWinningPeriod,
        specialPrize: '12345001',
      }

      const result = checkInvoice([0, 0, 1] as InvoiceDigits, [periodWithZero])

      expect(result.hasWon).toBe(true)
      expect(result.matches[0].prize).toBe('特別獎')
    })
  })

  describe('特獎比對', () => {
    it('應該正確比對特獎末三碼', () => {
      // 特獎: 87654321, 末三碼: 321
      const result = checkInvoice([3, 2, 1] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(true)
      expect(result.matches).toHaveLength(1)
      expect(result.matches[0]).toEqual({
        prize: '特獎',
        fullNumber: '87654321',
        prizeAmount: '200萬元',
        needsFullMatch: true,
      })
    })
  })

  describe('頭獎比對', () => {
    it('應該正確比對頭獎末三碼（第一組）', () => {
      // 頭獎第一組: 11122233, 末三碼: 233
      const result = checkInvoice([2, 3, 3] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(true)
      expect(result.matches).toHaveLength(1)
      expect(result.matches[0]).toEqual({
        prize: '頭獎',
        fullNumber: '11122233',
        prizeAmount: '20萬元',
        needsFullMatch: false,
      })
    })

    it('應該正確比對頭獎末三碼（第二組）', () => {
      // 頭獎第二組: 44455566, 末三碼: 566
      const result = checkInvoice([5, 6, 6] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(true)
      expect(result.matches[0].fullNumber).toBe('44455566')
    })

    it('應該正確比對頭獎末三碼（第三組）', () => {
      // 頭獎第三組: 77788899, 末三碼: 899
      const result = checkInvoice([8, 9, 9] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(true)
      expect(result.matches[0].fullNumber).toBe('77788899')
    })
  })

  describe('增頒六獎比對', () => {
    it('應該正確比對增頒六獎（完整三碼）', () => {
      // 增頒六獎: 123
      const result = checkInvoice([1, 2, 3] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(true)
      expect(result.matches).toHaveLength(1)
      expect(result.matches[0]).toEqual({
        prize: '增頒六獎',
        fullNumber: '123',
        prizeAmount: '200元',
        needsFullMatch: false,
      })
    })

    it('應該正確比對多組增頒六獎', () => {
      // 增頒六獎第二組: 456
      const result1 = checkInvoice([4, 5, 6] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result1.hasWon).toBe(true)

      // 增頒六獎第三組: 789
      const result2 = checkInvoice([7, 8, 9] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result2.hasWon).toBe(true)
    })
  })

  describe('未中獎情況', () => {
    it('應該在完全不符合時回傳未中獎', () => {
      const result = checkInvoice([0, 0, 0] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(false)
      expect(result.matches).toHaveLength(0)
    })

    it('應該在只符合部分數字時回傳未中獎', () => {
      // 678 的部分符合，但不是完整的末三碼
      const result = checkInvoice([6, 7, 0] as InvoiceDigits, [
        mockWinningPeriod,
      ])

      expect(result.hasWon).toBe(false)
    })
  })

  describe('邊界情況', () => {
    it('應該正確處理全零輸入', () => {
      const periodWithZero: WinningPeriod = {
        ...mockWinningPeriod,
        additionalSixthPrize: ['000'],
      }

      const result = checkInvoice([0, 0, 0] as InvoiceDigits, [periodWithZero])

      expect(result.hasWon).toBe(true)
      expect(result.matches[0].prize).toBe('增頒六獎')
    })

    it('應該正確處理沒有特別獎的情況', () => {
      const periodWithoutSpecial: WinningPeriod = {
        ...mockWinningPeriod,
        specialPrize: '',
      }

      const result = checkInvoice([6, 7, 8] as InvoiceDigits, [
        periodWithoutSpecial,
      ])

      // 不應該有特別獎的比對結果
      const hasSpecialPrize = result.matches.some(m => m.prize === '特別獎')
      expect(hasSpecialPrize).toBe(false)
    })

    it('應該正確處理沒有頭獎的情況', () => {
      const periodWithoutFirst: WinningPeriod = {
        ...mockWinningPeriod,
        firstPrize: [],
      }

      const result = checkInvoice([2, 3, 3] as InvoiceDigits, [
        periodWithoutFirst,
      ])

      const hasFirstPrize = result.matches.some(m => m.prize === '頭獎')
      expect(hasFirstPrize).toBe(false)
    })

    it('應該正確處理沒有增頒六獎的情況', () => {
      const periodWithoutAdditional: WinningPeriod = {
        ...mockWinningPeriod,
        additionalSixthPrize: [],
      }

      const result = checkInvoice([1, 2, 3] as InvoiceDigits, [
        periodWithoutAdditional,
      ])

      const hasAdditionalSixth = result.matches.some(
        m => m.prize === '增頒六獎',
      )
      expect(hasAdditionalSixth).toBe(false)
    })
  })

  describe('needsFullMatch 標記', () => {
    it('特別獎和特獎應該標記 needsFullMatch: true', () => {
      const result1 = checkInvoice([6, 7, 8] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result1.matches[0].needsFullMatch).toBe(true)

      const result2 = checkInvoice([3, 2, 1] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result2.matches[0].needsFullMatch).toBe(true)
    })

    it('頭獎和增頒六獎應該標記 needsFullMatch: false', () => {
      const result1 = checkInvoice([2, 3, 3] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result1.matches[0].needsFullMatch).toBe(false)

      const result2 = checkInvoice([1, 2, 3] as InvoiceDigits, [
        mockWinningPeriod,
      ])
      expect(result2.matches[0].needsFullMatch).toBe(false)
    })
  })
})
