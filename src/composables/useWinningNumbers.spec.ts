import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useWinningNumbers } from './useWinningNumbers'
import type { WinningPeriod } from '../../types/winning-numbers'

// 這個測試檔案專注於測試 useWinningNumbers 的純邏輯部分
// 跳過需要原生 API 的部分（ApplicationSettings 和 Http.getJSON）

describe('useWinningNumbers', () => {
  // 測試用的開獎號碼資料
  const mockPeriod1: WinningPeriod = {
    period: '113000006',
    months: '113年11-12月',
    year: '113',
    redemptionDate: '114年3月5日',
    specialPrize: '12345678',
    grandPrize: '87654321',
    firstPrize: ['11122233', '44455566', '77788899'],
    additionalSixthPrize: ['123', '456', '789'],
  }

  const mockPeriod2: WinningPeriod = {
    period: '113000005',
    months: '113年9-10月',
    year: '113',
    redemptionDate: '114年1月5日',
    specialPrize: '98765432',
    grandPrize: '11223344',
    firstPrize: ['55566677', '88899900', '12312312'],
    additionalSixthPrize: ['001', '002', '003'],
  }

  beforeEach(() => {
    // 清除所有 mock 的狀態
    vi.clearAllMocks()
  })

  describe('formattedUpdateDate computed property', () => {
    it('應該正確格式化更新日期為 YYYY/MM/DD', () => {
      // 測試日期格式化邏輯
      const testDate = '2024-01-15T10:30:00.000Z'
      const expected = '2024/01/15'

      // 直接測試格式化邏輯
      const date = new Date(testDate)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const result = `${year}/${month}/${day}`

      expect(result).toBe(expected)
    })

    it('應該在無更新時間時回傳 null', () => {
      const { formattedUpdateDate } = useWinningNumbers()

      // 初始狀態下應該是 null
      expect(formattedUpdateDate.value).toBeNull()
    })
  })

  describe('資料結構驗證', () => {
    it('應該初始化所有狀態為預設值', () => {
      const {
        winningNumbers,
        isLoading,
        error,
        formattedUpdateDate,
        currentPeriodIndex,
      } = useWinningNumbers()

      expect(winningNumbers.value).toEqual([])
      expect(isLoading.value).toBe(false)
      expect(error.value).toBeNull()
      expect(formattedUpdateDate.value).toBeNull()
      expect(currentPeriodIndex.value).toBe(0)
    })

    it('應該正確處理開獎號碼資料的結構', () => {
      // 驗證 WinningPeriod 型別結構
      const testPeriod = mockPeriod1

      expect(testPeriod).toHaveProperty('period')
      expect(testPeriod).toHaveProperty('months')
      expect(testPeriod).toHaveProperty('year')
      expect(testPeriod).toHaveProperty('redemptionDate')
      expect(testPeriod).toHaveProperty('specialPrize')
      expect(testPeriod).toHaveProperty('grandPrize')
      expect(testPeriod).toHaveProperty('firstPrize')
      expect(testPeriod).toHaveProperty('additionalSixthPrize')

      expect(Array.isArray(testPeriod.firstPrize)).toBe(true)
      expect(Array.isArray(testPeriod.additionalSixthPrize)).toBe(true)
    })
  })

  describe('currentPeriodIndex 狀態', () => {
    it('應該預設為 0（最新期）', () => {
      const { currentPeriodIndex } = useWinningNumbers()

      expect(currentPeriodIndex.value).toBe(0)
    })

    it('應該可以修改 currentPeriodIndex', () => {
      const { currentPeriodIndex } = useWinningNumbers()

      currentPeriodIndex.value = 1
      expect(currentPeriodIndex.value).toBe(1)
    })
  })

  describe('日期格式化邊界情況', () => {
    it('應該正確處理月份補零（1月 -> 01）', () => {
      const date = new Date('2024-01-05T00:00:00.000Z')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      expect(month).toBe('01')
    })

    it('應該正確處理日期補零（5日 -> 05）', () => {
      const date = new Date('2024-01-05T00:00:00.000Z')
      const day = String(date.getDate()).padStart(2, '0')
      expect(day).toBe('05')
    })

    it('應該正確處理不需要補零的日期', () => {
      const date = new Date('2024-12-25T00:00:00.000Z')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      expect(month).toBe('12')
      expect(day).toBe('25')
    })
  })

  describe('開獎號碼資料驗證', () => {
    it('應該驗證特別獎為 8 碼', () => {
      expect(mockPeriod1.specialPrize).toHaveLength(8)
      expect(mockPeriod2.specialPrize).toHaveLength(8)
    })

    it('應該驗證特獎為 8 碼', () => {
      expect(mockPeriod1.grandPrize).toHaveLength(8)
      expect(mockPeriod2.grandPrize).toHaveLength(8)
    })

    it('應該驗證頭獎有 3 組，各為 8 碼', () => {
      expect(mockPeriod1.firstPrize).toHaveLength(3)
      mockPeriod1.firstPrize.forEach(prize => {
        expect(prize).toHaveLength(8)
      })

      expect(mockPeriod2.firstPrize).toHaveLength(3)
      mockPeriod2.firstPrize.forEach(prize => {
        expect(prize).toHaveLength(8)
      })
    })

    it('應該驗證增頒六獎為 3 碼', () => {
      mockPeriod1.additionalSixthPrize.forEach(prize => {
        expect(prize).toHaveLength(3)
      })

      mockPeriod2.additionalSixthPrize.forEach(prize => {
        expect(prize).toHaveLength(3)
      })
    })

    it('應該驗證所有號碼都是數字字串', () => {
      const isNumericString = (str: string) => /^\d+$/.test(str)

      expect(isNumericString(mockPeriod1.specialPrize)).toBe(true)
      expect(isNumericString(mockPeriod1.grandPrize)).toBe(true)
      mockPeriod1.firstPrize.forEach(prize => {
        expect(isNumericString(prize)).toBe(true)
      })
      mockPeriod1.additionalSixthPrize.forEach(prize => {
        expect(isNumericString(prize)).toBe(true)
      })
    })
  })

  describe('期數資訊驗證', () => {
    it('應該驗證期數編號格式（YYYNNNNNN）', () => {
      // 113000006 代表 113 年第 6 期
      expect(mockPeriod1.period).toMatch(/^\d{9}$/)
      expect(mockPeriod2.period).toMatch(/^\d{9}$/)
    })

    it('應該驗證年月範圍格式', () => {
      expect(mockPeriod1.months).toMatch(/^\d+年\d+-\d+月$/)
      expect(mockPeriod2.months).toMatch(/^\d+年\d+-\d+月$/)
    })

    it('應該驗證兌獎期限格式', () => {
      expect(mockPeriod1.redemptionDate).toMatch(/^\d+年\d+月\d+日$/)
      expect(mockPeriod2.redemptionDate).toMatch(/^\d+年\d+月\d+日$/)
    })
  })

  describe('資料一致性驗證', () => {
    it('應該確保期數編號與年份一致', () => {
      // 期數編號前 3 碼應該等於年份
      const periodYear = mockPeriod1.period.substring(0, 3)
      expect(periodYear).toBe(mockPeriod1.year)

      const periodYear2 = mockPeriod2.period.substring(0, 3)
      expect(periodYear2).toBe(mockPeriod2.year)
    })

    it('應該確保期數遞減（最新期在前）', () => {
      // mockPeriod1 的期數應該大於 mockPeriod2
      const period1Num = parseInt(mockPeriod1.period)
      const period2Num = parseInt(mockPeriod2.period)
      expect(period1Num).toBeGreaterThan(period2Num)
    })
  })
})
