import { defineConfig } from 'vite';
export default defineConfig({ base: './', server: { hmr: process.env.NO_HMR ? false : undefined }, build: { chunkSizeWarningLimit: 3000, target: 'es2022' } });
