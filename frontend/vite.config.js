import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const envDir = fileURLToPath(new URL('../', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, '');
  const proxy = { '/api': 'http://127.0.0.1:' + (env.SERVER_PORT || 18080) };
  return {
    plugins: [react()],
    envDir,
    server: { port: Number(env.VITE_PORT || 5173), strictPort: true, proxy },
    preview: { proxy },
  };
});

