import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const edition = process.env.PUBLIC_SITE_EDITION === 'cn' ? 'cn' : 'global';
const siteUrl =
  process.env.PUBLIC_SITE_URL ||
  (edition === 'cn' ? 'https://fflab.example.cn' : 'https://lab.aronkenway.win');

export default defineConfig({
  site: siteUrl,
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    build: {
      assetsInlineLimit: 4096,
    },
  },
});
