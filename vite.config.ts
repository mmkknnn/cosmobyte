import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// On GitHub Actions the site is served from https://<user>.github.io/<repo>/,
// so the base path must be "/<repo>/". Locally it stays "/".
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1]
const base = process.env.GITHUB_ACTIONS && repoName ? `/${repoName}/` : '/'

// https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [react()],
})
