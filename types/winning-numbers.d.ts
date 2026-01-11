/**
 * 單期開獎號碼資料
 */
export interface WinningPeriod {
  // 獎期編號，例如 "113000005"
  period: string

  // 年月範圍，例如 "113年3-4月"
  months: string

  // 年份，例如 "113"
  year: string

  // 兌獎期限，例如 "113年7月5日"
  redemptionDate: string

  // 特別獎號碼（8碼，1000萬元）
  specialPrize: string

  // 特獎號碼（8碼，200萬元）
  grandPrize: string

  // 頭獎號碼（3組，各8碼，20萬元）
  firstPrize: string[]

  // 增頒六獎（末3碼，200元）
  additionalSixthPrize: string[]
}

/**
 * 遠端 API 回傳的完整資料結構
 */
export interface WinningNumbersApiResponse {
  // 資料最後更新時間（ISO 格式）
  updateTime: string

  // 所有期數的開獎號碼
  periods: WinningPeriod[]
}

/**
 * 本地儲存的開獎號碼資料（僅保存最新兩期）
 */
export interface WinningNumbersData {
  // 本地資料最後更新時間
  updateTime: string

  // 最新兩期的開獎號碼
  periods: WinningPeriod[]
}
