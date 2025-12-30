import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/transcribe-youtube': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/transcribe-upload': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/ask': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/search': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/video': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      }
    }
  }
})
