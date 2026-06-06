import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/chat': {
        target: 'https://jockstrap-seismic-kinfolk.ngrok-free.dev',
        changeOrigin: true,
        secure: false,
      },
      '/api': 'http://localhost:8000',
    },
  },
})
