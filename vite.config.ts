import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
  },
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  build: {
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'three-core';
          if (
            id.includes('node_modules/@react-three/') ||
            id.includes('node_modules/troika-three-text')
          ) {
            return 'r3f-drei';
          }
          if (id.includes('node_modules/gsap')) return 'gsap-vendor';
          if (id.includes('node_modules/howler')) return 'howler-vendor';
          return undefined;
        },
      },
    },
  },
});
