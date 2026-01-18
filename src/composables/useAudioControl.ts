import { Dialogs } from '@nativescript/core'
import { useAudio } from '../audio'
import { AUDIO_VERSIONS } from '../constants'

/**
 * 音效控制 Composable
 *
 * 提供音效開關和語言選擇的共用邏輯
 */
export function useAudioControl() {
  const { currentAudioVersion, isMuted, setAudioVersion, setMuted } = useAudio()

  /**
   * 切換音效開關
   */
  function toggleSound() {
    setMuted(!isMuted.value)
  }

  /**
   * 顯示音效版本選擇器
   */
  async function showAudioVersionSelector() {
    // 取得當前選中的版本
    const effectiveVersion = currentAudioVersion.value

    // 為當前選項加上勾選標記
    const actions = AUDIO_VERSIONS.map(v =>
      v.value === effectiveVersion ? `${v.label} ✓` : v.label,
    )

    const result = await Dialogs.action({
      title: '選擇鍵盤音效',
      cancelButtonText: '取消',
      actions,
    })

    if (!result || result === '取消') return

    // 移除勾選標記後查找對應版本
    const cleanLabel = result.replace(' ✓', '')
    const selectedVersion = AUDIO_VERSIONS.find(v => v.label === cleanLabel)

    if (selectedVersion) {
      setAudioVersion(selectedVersion.value)
      // 如果原本是靜音，選擇新音效後自動開啟聲音
      if (isMuted.value) {
        setMuted(false)
      }
    }
  }

  return {
    currentAudioVersion,
    isMuted,
    toggleSound,
    showAudioVersionSelector,
  }
}
