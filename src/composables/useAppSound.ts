import { TNSPlayer } from '@nativescript-community/audio'
import { ApplicationSettings, knownFolders, path } from '@nativescript/core'
import { watch } from 'nativescript-vue'
import { useAudio } from '../audio'
import { AUDIO_PATHS, RESULT_SOUND_PATHS, STORAGE_KEYS } from '../constants'
import type { AudioVersion } from '../../types/audio'

/**
 * App 音效播放 Composable
 *
 * 負責管理音效播放器實例，並提供數字按鍵與對獎結果音效播放功能
 */
export function useAppSound() {
  const { currentAudioVersion } = useAudio()

  // 用來記錄目前 Player 對應的音效版本
  // 初始化時優先從 ApplicationSettings 讀取，以確保與全局狀態同步
  let lastAudioVersion: AudioVersion =
    (ApplicationSettings.getString(
      STORAGE_KEYS.AUDIO_VERSION,
    ) as AudioVersion) || 'mandarin-male'

  // 音效播放器實例
  let player: TNSPlayer | null = null

  // 初始化播放器
  if (lastAudioVersion !== 'none') {
    player = new TNSPlayer()
  }

  // 對獎結果音效播放器（獨立於鍵盤音效）
  let resultPlayer: TNSPlayer | null = null

  // 輔助函式：根據版本重建或銷毀 Player
  // 回傳 true 代表需要(且已嘗試)銷毀資源
  async function updatePlayerForVersion(
    newVersion: AudioVersion,
  ): Promise<void> {
    if (newVersion === lastAudioVersion && player) {
      return // 版本沒變且 Player 存在，不用做事
    }

    lastAudioVersion = newVersion

    if (newVersion === 'none') {
      // 切換到靜音，釋放資源
      if (player) {
        const p = player
        player = null
        try {
          await p.dispose()
        } catch (e) {
          console.error('[useAppSound] Dispose error:', e)
        }
      }
    } else {
      // 切換到有聲，確保 Player 存在
      if (!player) {
        player = new TNSPlayer()
      }
    }
  }

  // 監聽音效版本變化 (保留 watch 作為即時反應機制)
  watch(currentAudioVersion, async newValue => {
    await updatePlayerForVersion(newValue)
  })

  /**
   * 播放數字按鍵音效
   * @param digit 數字 0-9
   */
  async function playDigitSound(digit: number) {
    // [Fix] 強制檢查 ApplicationSettings 中的最新設定
    // 這可以解決因 HMR 或組件生命週期導致 ref 狀態不同步的問題
    const storedVersion = ApplicationSettings.getString(
      STORAGE_KEYS.AUDIO_VERSION,
    ) as AudioVersion
    const effectiveVersion = storedVersion || lastAudioVersion

    // 如果存儲的設定跟當前記憶中的不一樣，立即更新 Player 狀態
    if (effectiveVersion !== lastAudioVersion) {
      await updatePlayerForVersion(effectiveVersion)
    }

    // 檢查是否啟用音效
    if (lastAudioVersion === 'none') {
      return
    }

    // 防呆：確保播放器存在
    if (!player) {
      player = new TNSPlayer()
    }

    // 驗證數字範圍
    if (digit < 0 || digit > 9) {
      return
    }

    try {
      // 取得音效檔案路徑
      const audioPath = getAudioPath(lastAudioVersion, digit)
      if (!audioPath) {
        return
      }

      // 播放音效
      const resolvedAudioPath = resolveAudioPath(audioPath)

      await player.playFromFile({
        audioFile: resolvedAudioPath,
        loop: false,
      })
    } catch (error) {
      console.error('[useAppSound] Play error:', error)
      // 容錯處理
      try {
        if (player) await player.dispose()
      } catch (e) {
        /* ignore */
      }
      player = new TNSPlayer()
    }
  }

  /**
   * 取得音效檔案路徑
   */
  function getAudioPath(version: AudioVersion, digit: number): string | null {
    const versionPaths = AUDIO_PATHS[version]
    if (!versionPaths) return null
    return versionPaths[digit] || null
  }

  /**
   * 將 ~/ 開頭路徑轉為 app 絕對路徑
   */
  function resolveAudioPath(filePath: string): string {
    if (!filePath.startsWith('~/')) {
      return filePath
    }

    const appPath = knownFolders.currentApp().path
    const relativePath = filePath.replace('~/', '')
    return path.join(appPath, relativePath)
  }

  /**
   * 內部通用播放函式：播放對獎結果音效
   */
  async function playResultSound(
    soundPath: string,
    debugName: string,
    volume: number = 1.0,
  ): Promise<void> {
    // 檢查是否啟用音效（尊重全域設定）
    const storedVersion = ApplicationSettings.getString(
      STORAGE_KEYS.AUDIO_VERSION,
    ) as AudioVersion

    if (storedVersion === 'none') {
      return
    }

    try {
      // 確保播放器存在
      if (!resultPlayer) {
        resultPlayer = new TNSPlayer()
      }

      // 設定音量
      resultPlayer.volume = volume

      const audioPath = resolveAudioPath(soundPath)

      await resultPlayer.playFromFile({
        audioFile: audioPath,
        loop: false,
      })
    } catch (error) {
      console.error(`[useAppSound] ${debugName} error:`, error)
      // 容錯處理：重建播放器
      try {
        if (resultPlayer) await resultPlayer.dispose()
      } catch (e) {
        /* ignore */
      }
      resultPlayer = new TNSPlayer()
    }
  }

  /**
   * 播放中獎音效
   */
  async function playWinSound() {
    return playResultSound(RESULT_SOUND_PATHS.WIN, 'playWinSound', 0.7)
  }

  /**
   * 播放未中獎音效
   */
  async function playLoseSound() {
    return playResultSound(RESULT_SOUND_PATHS.LOSE, 'playLoseSound')
  }

  /**
   * 釋放播放器資源
   * 注意：在組件銷毀時應呼叫此方法
   */
  function dispose() {
    if (player) {
      player.dispose().catch(e => console.error(e))
      player = null
    }
    if (resultPlayer) {
      resultPlayer.dispose().catch(e => console.error(e))
      resultPlayer = null
    }
  }

  return {
    playDigitSound,
    playWinSound,
    playLoseSound,
    dispose,
  }
}
