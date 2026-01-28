/**
 * 應用程式顏色管理
 *
 * NativeScript 的 CSS 選擇器（如 .ns-dark）在子元件中無法正確繼承，
 * 因此所有元件都需要使用 :backgroundColor 和 :color 屬性綁定。
 * 此模組集中管理所有顏色定義，方便維護和修改。
 */

// Tailwind 色碼參考
const COLORS = {
  // Green
  green50: '#f0fdf4',
  green100: '#d1fae5',
  green600: '#16a34a',

  // Emerald
  emerald800: '#065f46',
  emerald900: '#064e3b',

  // Slate
  slate200: '#e2e8f0',
  slate700: '#334155',
  slate900: '#0f172a',
  slate950: '#020617',

  // Red
  red500: '#ef4444',
  red600: '#dc2626',

  // Orange
  orange500: '#f97316',
  orange600: '#ea580c',

  // Basic
  white: '#ffffff',
} as const

/**
 * 主題顏色定義
 */
export const themeColors = {
  // 主背景色 (Page, ActionBar, 上半部顯示區)
  primary: {
    light: COLORS.green600,
    dark: COLORS.emerald900,
  },

  // 次要背景色 (下半部鍵盤區容器)
  secondary: {
    light: COLORS.green50,
    dark: COLORS.slate950,
  },

  // ActionBar
  actionBar: {
    bg: { light: COLORS.green600, dark: COLORS.emerald900 },
    text: { light: COLORS.white, dark: COLORS.white },
  },

  // 功能列按鈕 (Toolbar)
  toolbar: {
    bg: { light: COLORS.green100, dark: COLORS.emerald800 },
    text: { light: COLORS.emerald900, dark: COLORS.green100 },
  },

  // 一般數字鍵
  keyNormal: {
    bg: { light: COLORS.slate200, dark: COLORS.slate700 },
    text: { light: COLORS.slate900, dark: COLORS.white },
  },

  // 清除鍵 (C)
  keyClear: {
    bg: { light: COLORS.red500, dark: COLORS.red600 },
    text: { light: COLORS.white, dark: COLORS.white },
  },

  // 刪除鍵 (⌫)
  keyDelete: {
    bg: { light: COLORS.orange500, dark: COLORS.orange600 },
    text: { light: COLORS.white, dark: COLORS.white },
  },
} as const

/**
 * 根據深色模式取得顏色
 */
export function getColor(
  colorDef: { light: string; dark: string },
  isDark: boolean,
): string {
  return isDark ? colorDef.dark : colorDef.light
}

/**
 * 根據深色模式取得背景色和文字色
 */
export function getButtonColors(
  colorDef: {
    bg: { light: string; dark: string }
    text: { light: string; dark: string }
  },
  isDark: boolean,
): { bg: string; text: string } {
  return {
    bg: isDark ? colorDef.bg.dark : colorDef.bg.light,
    text: isDark ? colorDef.text.dark : colorDef.text.light,
  }
}
