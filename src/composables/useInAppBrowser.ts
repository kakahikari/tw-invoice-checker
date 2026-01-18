import { Utils } from '@nativescript/core'
import { InAppBrowser } from 'nativescript-inappbrowser'

/**
 * InAppBrowser 選項介面
 */
interface InAppBrowserOptions {
  // 是否為深色模式
  isDarkMode?: boolean
  // 自訂標題（僅 Android 支援）
  title?: string
}

/**
 * useInAppBrowser composable
 * 封裝 InAppBrowser 的使用，提供統一的樣式和錯誤處理
 */
export function useInAppBrowser() {
  /**
   * 在 app 內開啟網址
   * @param url 要開啟的網址
   * @param options 選項
   */
  async function openUrl(url: string, options: InAppBrowserOptions = {}) {
    const { isDarkMode = false } = options

    try {
      if (await InAppBrowser.isAvailable()) {
        await InAppBrowser.open(url, {
          // iOS 屬性
          dismissButtonStyle: 'cancel',
          preferredBarTintColor: isDarkMode ? '#0f172a' : '#7e22ce',
          preferredControlTintColor: 'white',
          readerMode: false,
          animated: true,
          modalPresentationStyle: 'pageSheet',
          modalTransitionStyle: 'coverVertical',
          modalEnabled: true,
          enableBarCollapsing: false,
          // Android 屬性
          showTitle: true,
          toolbarColor: isDarkMode ? '#0f172a' : '#7e22ce',
          secondaryToolbarColor: isDarkMode ? '#1e293b' : '#9333ea',
          navigationBarColor: isDarkMode ? '#0f172a' : '#7e22ce',
          enableUrlBarHiding: false,
          enableDefaultShare: false,
          hasBackButton: false,
          forceCloseOnRedirection: false,
        })
      } else {
        // 如果 InAppBrowser 不可用，則使用系統瀏覽器
        Utils.openUrl(url)
      }
    } catch (error) {
      console.error('[useInAppBrowser] InAppBrowser 開啟失敗:', error)
      // 發生錯誤時使用系統瀏覽器作為後備方案
      Utils.openUrl(url)
    }
  }

  return {
    openUrl,
  }
}
