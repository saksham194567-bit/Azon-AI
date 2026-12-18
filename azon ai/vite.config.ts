import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 12000, strictPort: true, allowedHosts: true },
  preview: { host: true, port: 12000, strictPort: true, allowedHosts: true },
  build: { target: 'es2020', chunkSizeWarningLimit: 1400 },
})
