import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://sccoos.github.io',
  base: '/sio-ddt-portal/',
  output: 'static',
  integrations: [mdx()],
  vite: { plugins: [tailwindcss()] },
});
