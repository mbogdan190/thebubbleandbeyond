import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.SITE_URL ? new URL(process.env.SITE_URL).pathname.replace(/\/?$/, '/') : '/',
  define: {
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  plugins: [
    react(),
    {
      name: 'social-image-url',
      transformIndexHtml(html) {
        const siteUrl = (process.env.SITE_URL || process.env.URL || process.env.CF_PAGES_URL || '').replace(/\/$/, '');
        return html.replaceAll('__SITE_URL__', siteUrl);
      },
    },
  ],
  resolve: {
    alias: {
      'react-native': 'react-native-web',
    },
  },
});
