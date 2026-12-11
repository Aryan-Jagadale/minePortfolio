# Aryan Jagadale — portfolio

A single-page, recruiter-friendly portfolio. Built with [Astro](https://astro.build) (static output) and two small React islands
(the floating nav and the hero black-hole animation).

## Run it

```
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
npm run check      # type-check (Astro + TypeScript)
```

Needs Node 22.23.4 or newer (`.nvmrc` pins 24).

## Where things live

| What | Where |
| --- | --- |
| All text content (experience, skills, links, projects) | `src/data/site.ts` |
| Page sections | `src/components/*.astro` |
| Floating nav (React island) | `src/components/Dock.tsx` |
| Black-hole animation (React island + canvas engine) | `src/components/BlackHole.tsx`, `src/scripts/blackhole.ts` |
| `<head>`, social tags, JSON-LD | `src/layouts/Base.astro` |
| `robots.txt`, `sitemap.xml`, `llms.txt` | `src/pages/*.ts` (generated from the same data) |
| Styles | `src/styles/global.css` |

To change wording or add projects, edit `src/data/site.ts` only. Everything else (page, structured data, `llms.txt`) follows.

## Public URL

The canonical link, social tags, sitemap, `robots.txt` and `llms.txt` all use one site URL. It is read from the `SITE_URL`
environment variable, falling back to the value in `astro.config.mjs`. When a custom domain is chosen, set `SITE_URL` in Netlify
and redeploy.

## Notes

- The black hole is not loaded on phones (screens 720px wide or narrower, or 480px tall or shorter).
- It honours "reduce motion" (one still frame) and has a Pause button.
- Deploys to Netlify as a static site (`netlify.toml`). There is deliberately no catch-all redirect, so unknown URLs return a real 404.
