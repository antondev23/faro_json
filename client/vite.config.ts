import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Puerto del backend Express (server/); ajustar si cambia.
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
