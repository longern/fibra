import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { allowedHosts: ['.preview.chatgpt.site'], port: 3000, strictPort: true }
})
