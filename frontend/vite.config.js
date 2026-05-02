import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 5174,
    host: '0.0.0.0',
    strictPort: false,
  }
})
