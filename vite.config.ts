import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'NEXT_PUBLIC_']);
  const siteUrl = (env.VITE_SITE_URL || 'https://bemat.ru').replace(/\/+$/, '');
  const plugins = [react(), tailwindcss(), {
    name: 'bemat-site-metadata',
    transformIndexHtml(html: string) { return html.replaceAll('https://bemat.ru', siteUrl); },
  }];
  const processEnvDefines: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    processEnvDefines[`process.env.${key}`] = JSON.stringify(value);
  }

  return {
    plugins,
    envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
    define: processEnvDefines,
  };
})
