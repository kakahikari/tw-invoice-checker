# tw-invoice-checker

發票來對喔

## 技術綫

- **核心框架**: NativeScript
- **前端**: Vue 3(nativescript-vue) & TypeScript
- **樣式**: Tailwind CSS 4
- **建置工具** Vite

## 目錄結構

```
tw-invoice-checker/
├── src/                          # 應用程式原始碼
│   ├── app.ts                    # 應用程式進入點
│   ├── app.css                   # 全域樣式
│   ├── globals.ts                # 全域設定（觸控動畫等）
│   ├── constants.ts              # 常數定義
│   ├── theme.ts                  # 全域主題狀態 (深色/淺色模式)
│   └── components/               # Vue 元件
│
├── App_Resources/                # 原生平台資源
│   ├── Android/                  # Android 特定資源
│   │   ├── app.gradle           # Android Gradle 設定
│   │   └── src/                 # Android 原生程式碼
│   └── iOS/                      # iOS 特定資源
│       ├── Assets.xcassets      # iOS 圖片資源
│       ├── Info.plist           # iOS 應用資訊
│       └── build.xcconfig       # iOS 建置設定
│
├── types/                        # TypeScript 型別定義
├── hooks/                        # NativeScript hooks
└── patches/                      # npm 套件修補檔案
```

## 開發

Setup the repo:

```
npm install
```

### Develop with HMR

This will start Vite dev server and open a socket to the NativeScript app to develop with HMR for quick edits.

```
npm run dev:ios

// Or...

npm run dev:android
```

#### 開發伺服器與連線機制

1.  **Vite Server**: 電腦端啟動 WebSocket 伺服器 (Port `5173`)，負責 HMR (熱重載) 與檔案派送
2.  **App Client**: 手機/模擬器上的 App 啟動後，會透過網路連回電腦 IP 載入程式碼

若 App 啟動後**黑畫面**或出現連線錯誤，通常是因為**手機無法存取電腦 IP**

#### 連線方式指南

- **模擬器 (Simulator)**:
  - 直接使用電腦網路，通常無需設定

- **實體機 - 同區域網路 (Wi-Fi)**:
  - 確保手機與電腦連線到**同一個 Wi-Fi**。
  - 注意防火牆設定需允許 Port 5173。

### Develop with Live Reload

此模式不使用 HMR (熱重載)，每次存檔皆會重啟 App，但**不需要**手機與電腦的網路互通

```
ns debug ios --no-hmr

// Or...

ns debug android --no-hmr
```

### Clean All Temporary Files

```
npm run clean
```

### 樣式系統

本專案使用 Tailwind CSS 4 搭配自定義 CSS class 進行樣式管理。所有關於配色的定義統一集中於 `src/app.css`，避免在 Vue 模板中散落顏色邏輯

#### 深色/淺色模式 (Dark Mode)

結合了 CSS class 與 Vue 的狀態管理：

1.  **狀態管理**: 使用 `src/theme.ts` 中的 `useTheme` hook 統一管理狀態與持久化。
2.  **樣式套用**: 透過在根元素 (`Page`) 切換 `.ns-dark` class 來實現樣式切換：

    ```vue
    <script setup>
    import { useTheme } from '../theme'
    const { isDarkMode } = useTheme()
    </script>

    <template>
      <Page :class="{ 'ns-dark': isDarkMode }">
        <!-- 內容 -->
      </Page>
    </template>
    ```

3.  **樣式定義**: 在 `src/app.css` 中使用 `.ns-dark` 前綴或後代選擇器定義深色模式樣式：

    ```css
    /* 淺色模式 */
    .theme-bg-primary {
      background-color: #16a34a;
    }

    /* 深色模式 */
    .ns-dark .theme-bg-primary {
      background-color: #064e3b;
    }
    ```

## 測試

### 概述

本專案使用 Vitest 為核心業務邏輯撰寫單元測試。由於這是 NativeScript 專案，測試策略專注於純邏輯部分，避開需要原生環境的程式碼

### 測試統計

- **總測試數**: 40 個
- **測試檔案**: 2 個
- **測試覆蓋範圍**:
  - ✅ `useInvoiceChecker` - 21 個測試
  - ✅ `useWinningNumbers` - 19 個測試

### 執行測試

```bash
# 執行所有測試
npm test
```

### 測試架構

#### 測試檔案位置

測試檔案與被測試檔案放在同一目錄：

```
src/composables/
├── useInvoiceChecker.ts
├── useInvoiceChecker.spec.ts       # ← 測試檔案
├── useWinningNumbers.ts
└── useWinningNumbers.spec.ts       # ← 測試檔案
```

#### Mock 設定

為了在 Node.js 環境中測試 NativeScript 程式碼，建立了 mock 檔案：

```
__mocks__/
├── nativescript-vue.ts             # Mock Vue 3 API
├── @nativescript/core.ts           # Mock NativeScript 核心模組
└── nativescript-inappbrowser.ts    # Mock InAppBrowser 套件
```

這些 mock 在 `vitest.config.ts` 中透過 alias 設定自動載入
