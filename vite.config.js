import { fileURLToPath, URL } from 'node:url'

import { PRIMARY_COLOR } from './src/theme.js'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { VantResolver, VantImports } from '@vant/auto-import-resolver';
import { VitePWA } from 'vite-plugin-pwa';
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
    AutoImport({
      imports: [VantImports()],
      resolvers: [VantResolver()],
    }),
    Components({
      resolvers: [VantResolver()],
    }),
    VitePWA({
      registerType: 'autoUpdate',
      srcDir: 'src',
      filename: 'service-worker.js',
      strategies: 'injectManifest',
      injectRegister: 'auto',
      manifest: {
        name: 'YoYoScore',
        short_name: 'YoYoScore',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: PRIMARY_COLOR,
        icons: [
          {
            src: 'YoYoScoreNew.webp', // 相对于 public 目录
            sizes: '192x192',
            type: 'image/webp'
          },
          {
            src: 'YoYoScoreNew.webp', // 相对于 public 目录
            sizes: '512x512',
            type: 'image/webp'
          }
        ]
      }
    })
  ],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].[hash].js',
        chunkFileNames: 'assets/[name].[hash].js',
        assetFileNames: 'assets/[name].[hash].[ext]'
      }
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  }
})
