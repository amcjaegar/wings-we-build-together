import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * GitHub Pages serves a project site from https://<user>.github.io/<repo>/
 * so every asset URL must be prefixed with "/<repo>/".
 *
 * - In GitHub Actions the workflow sets BASE_PATH="/<repo-name>/" automatically.
 * - Locally (`npm run dev`) the base is "/".
 * - A local production build without BASE_PATH uses a relative base ("./"),
 *   which also works from any sub-folder.
 */
export default defineConfig(({ command }) => ({
  base: process.env.BASE_PATH ?? (command === 'build' ? './' : '/'),
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
}));
