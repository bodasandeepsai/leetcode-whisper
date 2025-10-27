import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), crx({ manifest })],
  // Ensure the background script is treated as a build entry so the
  // generated manifest points to a real file instead of a dev-time loader
  // that imports from the Vite dev server (http://localhost:5173/...).
  // Also set base to an empty string so asset URLs are relative which is
  // important for Chrome extension packaging.
  base: '',
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        // include the background as an explicit entry so it's bundled
        background: path.resolve(__dirname, 'src/background.js'),
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
