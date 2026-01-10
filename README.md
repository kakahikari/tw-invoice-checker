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

### Develop with Live Reload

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
    import { useTheme } from "../theme";
    const { isDarkMode } = useTheme();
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
