import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const verificationRuntime = fileURLToPath(new URL('./scripts/verification-runtime.ts', import.meta.url));

export default defineConfig({
  plugins: [sveltekit({ adapter: adapter() })],
  resolve: {
    alias: [{ find: '#lib/server/rooms/runtime.js', replacement: verificationRuntime }],
    conditions: ['browser'],
  },
});
