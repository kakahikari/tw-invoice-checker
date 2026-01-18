import { Application } from '@nativescript/core'

/**
 * 版本資訊介面
 */
interface VersionInfo {
  // 應用程式版本號（如 "1.0.0"）
  version: string
  // 建置號碼（iOS: CFBundleVersion, Android: versionCode）
  buildNumber: string
  // 平台名稱
  platform: 'iOS' | 'Android'
}

/**
 * useAppVersion composable
 * 從原生平台 API 讀取應用程式版本號與建置資訊
 */
export function useAppVersion() {
  /**
   * 取得應用程式版本號
   * @returns 版本號字串，例如 "1.0.0"
   */
  function getAppVersion(): string {
    if (__APPLE__) {
      // iOS: 從 Info.plist 讀取 CFBundleShortVersionString
      const mainBundle = NSBundle.mainBundle
      const version = mainBundle.infoDictionary.objectForKey(
        'CFBundleShortVersionString',
      )
      return version?.toString() || '1.0.0'
    } else {
      // Android: 從 PackageInfo 讀取 versionName
      const context = Application.android.nativeApp.getApplicationContext()
      const packageManager = context.getPackageManager()
      const packageName = context.getPackageName()
      try {
        const packageInfo = packageManager.getPackageInfo(packageName, 0)
        return packageInfo.versionName || '1.0.0'
      } catch (error) {
        console.error('[useAppVersion] 無法讀取 Android 版本號:', error)
        return '1.0.0'
      }
    }
  }

  /**
   * 取得建置號碼
   * @returns 建置號碼字串
   */
  function getBuildNumber(): string {
    if (__APPLE__) {
      // iOS: 從 Info.plist 讀取 CFBundleVersion
      const mainBundle = NSBundle.mainBundle
      const buildNumber =
        mainBundle.infoDictionary.objectForKey('CFBundleVersion')
      return buildNumber?.toString() || '1'
    } else {
      // Android: 從 PackageInfo 讀取 versionCode
      const context = Application.android.nativeApp.getApplicationContext()
      const packageManager = context.getPackageManager()
      const packageName = context.getPackageName()
      try {
        const packageInfo = packageManager.getPackageInfo(packageName, 0)
        // Android API 28+ 使用 getLongVersionCode()，舊版使用 versionCode
        const versionCode =
          packageInfo.getLongVersionCode?.() ?? packageInfo.versionCode
        return versionCode.toString()
      } catch (error) {
        console.error('[useAppVersion] 無法讀取 Android 建置號:', error)
        return '1'
      }
    }
  }

  /**
   * 取得完整版本資訊
   * @returns 版本資訊物件
   */
  function getVersionInfo(): VersionInfo {
    return {
      version: getAppVersion(),
      buildNumber: getBuildNumber(),
      platform: __APPLE__ ? 'iOS' : 'Android',
    }
  }

  return {
    getAppVersion,
    getBuildNumber,
    getVersionInfo,
  }
}
