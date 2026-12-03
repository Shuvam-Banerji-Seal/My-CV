import { defineConfig } from 'vite'

export default defineConfig({
  base: '/My-CV/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // three.js alone is ~500 kB; keep it in its own long-cached chunk.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] }
      }
    }
  }
})
