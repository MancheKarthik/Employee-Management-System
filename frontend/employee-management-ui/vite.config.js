import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The backend's CORS policy allows http://localhost:5173, so always use this port.
    port: 5173,
    strictPort: true,
    // Same-origin proxy so the login cookie is first-party on http://localhost:5173.
    proxy: {
      '/api': {
        target: 'http://localhost:5203',
        changeOrigin: true,
      },
    },
  },
})
