/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{css,vue,ts,tsx}"],
  // 使用 .ns-dark class 控制深色模式（NativeScript 自動套用）
  darkMode: ["class", ".ns-dark"],
  theme: {
    extend: {},
  },
  plugins: [],
  corePlugins: {
    // disables browser-specific resets
    preflight: false,
  },
};
