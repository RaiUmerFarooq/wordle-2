import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [react(),tailwindcss()],
  server: {
     allowedHosts: [
      'videogenic-appetizingly-lenora.ngrok-free.dev', // 👈 add your ngrok host here
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:4000', // 👈 your backend
        changeOrigin: true,
        secure: false,
      },
      '/socket.io': {
        target: 'http://localhost:4000',
        ws: true, // 👈 enables websocket proxying
      },
    },
  },
})
