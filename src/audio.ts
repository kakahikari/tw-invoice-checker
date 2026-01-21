import { ref, watch, onMounted } from 'nativescript-vue'
import { ApplicationSettings } from '@nativescript/core'
import { STORAGE_KEYS, AUDIO_VERSIONS } from './constants'
import type { AudioVersion } from '../types/audio'

// 建立全域單例狀態（預設值）
const currentAudioVersion = ref<AudioVersion>('mandarin-male')
const isMuted = ref(false)
let isInitialized = false

// 統一處理狀態持久化
watch(currentAudioVersion, newValue => {
  try {
    ApplicationSettings.setString(STORAGE_KEYS.AUDIO_VERSION, newValue)
  } catch (error) {
    console.error('Error saving audio version:', error)
  }
})

watch(isMuted, newValue => {
  try {
    ApplicationSettings.setBoolean(STORAGE_KEYS.IS_MUTED, newValue)
  } catch (error) {
    console.error('Error saving muted state:', error)
  }
})

/**
 * 音效狀態管理 Composable
 *
 * 提供全域音效版本狀態管理與持久化
 */
export function useAudio() {
  onMounted(() => {
    if (!isInitialized) {
      isInitialized = true
      try {
        let storedVersion = ApplicationSettings.getString(
          STORAGE_KEYS.AUDIO_VERSION,
          'mandarin-male',
        )
        let storedMuted = ApplicationSettings.getBoolean(
          STORAGE_KEYS.IS_MUTED,
          false,
        )

        // 遷移舊的 'none' 狀態
        if (storedVersion === 'none') {
          storedVersion = 'mandarin-male'
          storedMuted = true
          // 立即寫入修正後的狀態
          ApplicationSettings.setString(
            STORAGE_KEYS.AUDIO_VERSION,
            storedVersion,
          )
          ApplicationSettings.setBoolean(STORAGE_KEYS.IS_MUTED, true)
        }

        currentAudioVersion.value = storedVersion as AudioVersion
        isMuted.value = storedMuted
      } catch (error) {
        console.error('Error initializing audio settings:', error)
      }
    }
  })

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
