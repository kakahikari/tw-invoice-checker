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
