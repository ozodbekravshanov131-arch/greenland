import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev server is exposed through a gateway that forwards port 3000,
// so bind to all interfaces and allow any Host header.
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    allowedHosts: true,
  },
});
