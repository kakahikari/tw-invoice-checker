import { ref, watch } from 'nativescript-vue'
import { ApplicationSettings } from '@nativescript/core'
import { STORAGE_KEYS, AUDIO_VERSIONS } from './constants'
import type { AudioVersion } from '../types/audio'

// 建立全域單例狀態
const currentAudioVersion = ref<AudioVersion>(
  ApplicationSettings.hasKey(STORAGE_KEYS.AUDIO_VERSION)
    ? (ApplicationSettings.getString(
        STORAGE_KEYS.AUDIO_VERSION,
      ) as AudioVersion)
    : 'mandarin-male', // 預設國語男聲
)

// 統一處理狀態持久化
watch(currentAudioVersion, newValue => {
  ApplicationSettings.setString(STORAGE_KEYS.AUDIO_VERSION, newValue)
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
    ApplicationSettings.setString(STORAGE_KEYS.AUDIO_VERSION, version)
  }

  /**
   * 取得當前音效版本的顯示標籤
   */
  function getCurrentVersionLabel(): string {
    const info = AUDIO_VERSIONS.find(v => v.value === currentAudioVersion.value)
    return info?.label || '關閉音效'
  }

  return {
    currentAudioVersion, // 唯讀的 ref
    setAudioVersion,
    getCurrentVersionLabel,
  }
}
