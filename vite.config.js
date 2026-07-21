import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // 💡 THIS 'define' BLOCK IS THE MAGIC FIX FOR AWS COGNITO IN VITE:
  define: {
    global: 'window',
    'process.env': {},
  },
})