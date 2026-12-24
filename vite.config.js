import { defineConfig } from 'vite';
// a program text with a single letter beyond Latin-1 takes a browser two bytes for every letter: such letters are written as \uXXXX instead
const narrow = { name: 'narrow', generateBundle(_, b) { for (const f of Object.values(b)) if (f.type === 'chunk') f.code = f.code.replace(/[^\x00-\xff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')); } };
export default defineConfig({ base: './', plugins: [narrow], server: { hmr: process.env.NO_HMR ? false : undefined }, build: { chunkSizeWarningLimit: 3000, target: 'es2022' } });
