import type { APIRoute } from 'astro';

// AI search/assistant crawlers are explicitly welcome. Bot names change over time: review this list now and then.
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'CCBot'];

export const GET: APIRoute = ({ site }) => {
  const base = new URL('/', site!).href;
  const body = [
    '# Everyone is welcome, including AI search and assistant crawlers.',
    'User-agent: *',
    'Allow: /',
    '',
    ...AI_BOTS.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', '']),
    `Sitemap: ${new URL('sitemap.xml', base).href}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
