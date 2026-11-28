import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://seogroupsbuytools.com',
  trailingSlash: 'always',
  server: { host: '0.0.0.0', port: 3000 }
});
