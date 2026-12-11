import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// The public URL drives the canonical link, social tags, sitemap, robots.txt and llms.txt.
// Change it in ONE place: set SITE_URL in Netlify (or edit the fallback below) once the final domain is decided.
const site = process.env.SITE_URL ?? 'https://aaryansj-portfolio.netlify.app';

export default defineConfig({
  site,
  integrations: [react()],
});
