import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// IMPORTANT for GitHub Pages:
// If your repo is at https://github.com/<user>/conference-booking,
// the deployed site will live at https://<user>.github.io/conference-booking/.
// The `base` option below MUST match the repo name (with leading + trailing slash)
// so that built asset URLs resolve correctly. Change it if your repo name differs.
//
// If you're deploying to a custom domain or a user/organization site
// (https://<user>.github.io/), set base to '/' instead.
const REPO_NAME = 'conference-booking';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Use repo subpath only for production builds; dev server uses '/'.
  base: command === 'build' ? `/${REPO_NAME}/` : '/',
  server: {
    port: 5173,
    open: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    // Reduce bundle warnings; FullCalendar is fairly large.
    chunkSizeWarningLimit: 1000,
  },
}));
