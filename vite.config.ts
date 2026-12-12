import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Le site est servi sur https://badis-ar.github.io/lettrine/
  base: '/lettrine/',
  plugins: [react()],
})
