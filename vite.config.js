import { defineConfig } from 'vite';
export default defineConfig({
  build: { chunkSizeWarningLimit: 850 },
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**', '**/*.sqlite*'] }
  }
});
