import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The game is published on its own domain (apollon11.mnk3.space) from the site root,
// so the base path is always "/".
// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
})
