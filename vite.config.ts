import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Recharts (+ its d3 helpers) is ~545 kB on its own and can't be split further.
    // It's only loaded when the Progress or Report tab opens, so first load stays small.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Split big libraries into their own cached files.
        manualChunks: {
          motion: ['framer-motion'],
          charts: ['recharts'],
        },
      },
    },
  },
});
