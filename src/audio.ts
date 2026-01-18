import { ref, watch } from 'nativescript-vue'
import { ApplicationSettings } from '@nativescript/core'
import { STORAGE_KEYS, AUDIO_VERSIONS } from './constants'
import type { AudioVersion } from '../types/audio'

// 初始狀態讀取與遷移邏輯
let initialVersion = ApplicationSettings.getString(
  STORAGE_KEYS.AUDIO_VERSION,
  'mandarin-male',
)
let initialMuted = ApplicationSettings.getBoolean(STORAGE_KEYS.IS_MUTED, false)

// 遷移舊的 'none' 狀態
if (initialVersion === 'none') {
  initialVersion = 'mandarin-male'
  initialMuted = true
  // 立即寫入修正後的狀態
  ApplicationSettings.setString(STORAGE_KEYS.AUDIO_VERSION, initialVersion)
  ApplicationSettings.setBoolean(STORAGE_KEYS.IS_MUTED, true)
}

// 建立全域單例狀態
const currentAudioVersion = ref<AudioVersion>(initialVersion as AudioVersion)
const isMuted = ref(initialMuted)

// 統一處理狀態持久化
watch(currentAudioVersion, newValue => {
  ApplicationSettings.setString(STORAGE_KEYS.AUDIO_VERSION, newValue)
})

watch(isMuted, newValue => {
  ApplicationSettings.setBoolean(STORAGE_KEYS.IS_MUTED, newValue)
})

/**
 * 音效狀態管理 Composable
 *
 * 提供全域音效版本狀態管理與持久化
 */
export function useAudio() {
  /**
   * 設定音效版本
   */
  function setAudioVersion(version: AudioVersion) {
    const isValid = AUDIO_VERSIONS.some(v => v.value === version)
    if (!isValid) return

    currentAudioVersion.value = version
  }

  /**
   * 設定靜音狀態
   */
  function setMuted(muted: boolean) {
    isMuted.value = muted
  }

  /**
   * 取得當前音效版本的顯示標籤
   */
  function getCurrentVersionLabel(): string {
    if (isMuted.value) return '關閉音效'
    const info = AUDIO_VERSIONS.find(v => v.value === currentAudioVersion.value)
    return info?.label || '未知'
  }

  return {
    currentAudioVersion, // 唯讀的 ref
    isMuted,
    setAudioVersion,
    setMuted,
    getCurrentVersionLabel,
  }
}
