import type { AudioVersion, AudioVersionInfo } from '../types/audio'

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
  // 鍵盤音效版本
  AUDIO_VERSION: 'audioVersion',
  // 音效是否靜音
  IS_MUTED: 'isMuted',
  // 鍵盤佈局是否反轉
  KEYPAD_LAYOUT_REVERSED: 'keypadLayoutReversed',
} as const

// 音效版本列表
export const AUDIO_VERSIONS: readonly AudioVersionInfo[] = [
  { value: 'mandarin-male', label: '國語男聲' },
  { value: 'mandarin-female', label: '國語女聲' },
  { value: 'taiwanese-male', label: '台語男聲' },
  { value: 'taiwanese-female', label: '台語女聲' },
] as const

// 音效檔案路徑對應（0-9 的音效路徑）
export const AUDIO_PATHS: Record<AudioVersion, Record<number, string> | null> =
  {
    'mandarin-male': {
      0: '~/assets/sounds/mandarin-male/0.m4a',
      1: '~/assets/sounds/mandarin-male/1.m4a',
      2: '~/assets/sounds/mandarin-male/2.m4a',
      3: '~/assets/sounds/mandarin-male/3.m4a',
      4: '~/assets/sounds/mandarin-male/4.m4a',
      5: '~/assets/sounds/mandarin-male/5.m4a',
      6: '~/assets/sounds/mandarin-male/6.m4a',
      7: '~/assets/sounds/mandarin-male/7.m4a',
      8: '~/assets/sounds/mandarin-male/8.m4a',
      9: '~/assets/sounds/mandarin-male/9.m4a',
    },
    'mandarin-female': {
      0: '~/assets/sounds/mandarin-female/0.m4a',
      1: '~/assets/sounds/mandarin-female/1.m4a',
      2: '~/assets/sounds/mandarin-female/2.m4a',
      3: '~/assets/sounds/mandarin-female/3.m4a',
      4: '~/assets/sounds/mandarin-female/4.m4a',
      5: '~/assets/sounds/mandarin-female/5.m4a',
      6: '~/assets/sounds/mandarin-female/6.m4a',
      7: '~/assets/sounds/mandarin-female/7.m4a',
      8: '~/assets/sounds/mandarin-female/8.m4a',
      9: '~/assets/sounds/mandarin-female/9.m4a',
    },
    'taiwanese-male': {
      0: '~/assets/sounds/taiwanese-male/0.m4a',
      1: '~/assets/sounds/taiwanese-male/1.m4a',
      2: '~/assets/sounds/taiwanese-male/2.m4a',
      3: '~/assets/sounds/taiwanese-male/3.m4a',
      4: '~/assets/sounds/taiwanese-male/4.m4a',
      5: '~/assets/sounds/taiwanese-male/5.m4a',
      6: '~/assets/sounds/taiwanese-male/6.m4a',
      7: '~/assets/sounds/taiwanese-male/7.m4a',
      8: '~/assets/sounds/taiwanese-male/8.m4a',
      9: '~/assets/sounds/taiwanese-male/9.m4a',
    },
    'taiwanese-female': {
      0: '~/assets/sounds/taiwanese-female/0.m4a',
      1: '~/assets/sounds/taiwanese-female/1.m4a',
      2: '~/assets/sounds/taiwanese-female/2.m4a',
      3: '~/assets/sounds/taiwanese-female/3.m4a',
      4: '~/assets/sounds/taiwanese-female/4.m4a',
      5: '~/assets/sounds/taiwanese-female/5.m4a',
      6: '~/assets/sounds/taiwanese-female/6.m4a',
      7: '~/assets/sounds/taiwanese-female/7.m4a',
      8: '~/assets/sounds/taiwanese-female/8.m4a',
      9: '~/assets/sounds/taiwanese-female/9.m4a',
    },
  }

// 對獎結果音效路徑
export const RESULT_SOUND_PATHS = {
  WIN: '~/assets/sounds/win.mp3',
  LOSE: '~/assets/sounds/lose.mp3',
} as const

// 鍵盤佈局配置
export const KEYPAD_LAYOUTS = {
  NORMAL: [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['C', '0', '⌫'],
  ],
  REVERSED: [
    ['7', '8', '9'],
    ['4', '5', '6'],
    ['1', '2', '3'],
    ['C', '0', '⌫'],
  ],
} as const
