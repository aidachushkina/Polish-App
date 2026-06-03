import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// При сборке для GitHub Pages приложение публикуется по пути /Polish-App/.
// В режиме разработки (`npm run dev`) база остаётся корневой.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Polish-App/' : '/',
  plugins: [react()],
}))
