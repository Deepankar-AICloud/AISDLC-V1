import { defineConfig } from 'vite';
import basicSsl from '@vitejs/plugin-basic-ssl';

// Static, client-only build: no framework plugins, no API/backend.
// basicSsl is applied only to the local `vite preview` server (self-signed
// cert, dev/test use only) so the e2e hosting suite can exercise a real
// HTTPS response without requiring an actual Azure deployment; it has no
// effect on the static build output.
export default defineConfig({
  plugins: [basicSsl({ name: 'calculator-preview' })],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  preview: {
    https: true,
    port: 4173,
    strictPort: true,
  },
});
