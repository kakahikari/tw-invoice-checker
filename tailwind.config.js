/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{css,vue,ts,tsx}'],
  // 注意：.ns-dark 在子元件中無法正確繼承，深色模式顏色由 src/colors.ts 管理
  darkMode: ['class', '.ns-dark'],
  theme: {
    extend: {},
  },
  plugins: [],
  corePlugins: {
    // disables browser-specific resets
    preflight: false,
  },
}
