import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function normalizeBase(rawBase) {
  if (!rawBase || rawBase === '/') {
    return '/';
  }

  return `/${rawBase.replace(/^\/+|\/+$/g, '')}/`;
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = normalizeBase(env.VITE_APP_BASE || '/');

  return {
    base,
    server: {
      host: true,
      allowedHosts: ['pieroaxiom.sistema-gerenciador.vps-kinghost.net'],
    },
    preview: {
      host: true,
      allowedHosts: ['pieroaxiom.sistema-gerenciador.vps-kinghost.net'],
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});
