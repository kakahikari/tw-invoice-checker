// APP 相關常數
export const APP_NAME = '發票來對喔'

// 外部資源網址
export const URLS = {
  // 開獎號碼資料來源
  WINNING_NUMBERS:
    'https://kakahikari.me/tw-invoice-checker-web/winning-numbers.json',
  // 隱私權政策頁面
  PRIVACY_POLICY:
    'https://kakahikari.me/tw-invoice-checker-web/privacy-policy.html',
} as const

// ApplicationSettings 儲存 key
export const STORAGE_KEYS = {
  DARK_MODE: 'darkModeEnabled',
  WINNING_NUMBERS_UPDATE_TIME: 'winningNumbersUpdateTime',
  // 開獎號碼資料（最新兩期）
  WINNING_NUMBERS: 'winningNumbers',
} as const
