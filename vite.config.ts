import { defineConfig } from 'vite'
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  build: { chunkSizeWarningLimit: 850 },
  server: { host: '127.0.0.1' },
})
