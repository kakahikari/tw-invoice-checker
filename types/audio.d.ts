/**
 * 音效版本類型
 */
export type AudioVersion =
  | 'mandarin-male' // 國語男聲
  | 'mandarin-female' // 國語女聲
  | 'taiwanese-male' // 台語男聲
  | 'taiwanese-female' // 台語女聲
  | 'none' // 關閉音效

/**
 * 音效版本顯示資訊
 */
export interface AudioVersionInfo {
  /** 音效版本值 */
  value: AudioVersion
  /** 顯示標籤 */
  label: string
}
