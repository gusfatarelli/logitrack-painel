/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No GitHub Pages o site fica em /logitrack-painel/, localmente fica na raiz
export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? '/logitrack-painel/' : '/',
  test: {
    environment: 'node',
  },
})
