import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  // GitHub Pages 部署配置
  base: process.env.NODE_ENV === 'production' ? '/remove-watermark-app/' : '/',
  resolve: {
    alias: {
      '@': resolve(__dirname, '.'),
      '@/utils': resolve(__dirname, 'utils'),
      '@/components': resolve(__dirname, 'components'),
      '@/pages': resolve(__dirname, 'pages')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 8080,
    open: true
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html')
      }
    }
  }
})