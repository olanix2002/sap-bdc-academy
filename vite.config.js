import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // AlaSQL's bundled parser references `require.main` at runtime in the browser.
  define: { 'require.main': 'undefined' },
  server: { port: 5173 }
})