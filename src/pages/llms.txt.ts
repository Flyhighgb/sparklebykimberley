import type { APIRoute } from 'astro';
import { getTutorials, settings, etsyShopUrl } from '../lib/content';

// A plain-text guide to the site for AI assistants (see llmstxt.org). Optional, but cheap to keep up to date.
export const GET: APIRoute = async () => {
  const site = 'https://sparklebykimberley.co.uk';
  const tutorials = await getTutorials();
  const lines = [
    `# ${settings.siteName}`,
    '',
    '> Step-by-step papercraft tutorials for children and adults, written by Kimberley in the UK, with free printable templates. Each tutorial lists the time, age range, cost and materials.',
    '',
    '## Hubs',
    `- [Crafts for kids](${site}/crafts/kids): easy paper crafts sorted by age`,
    `- [Crafts for grown-ups](${site}/crafts/grown-ups): card making, quilling and origami`,
    `- [Christmas crafts](${site}/crafts/christmas)`,
    `- [Free printables](${site}/printables)`,
    `- [About Kimberley](${site}/about)`,
    '',
    '## Tutorials',
    ...tutorials.map((t) => `- [${t.data.title}](${site}/tutorials/${t.id}): ${t.data.summary || t.data.description}`),
    '',
    '## Shop',
    etsyShopUrl ? `- [Sparkle by Kimberley on Etsy](${etsyShopUrl}): handmade cards, hair accessories and printables` : `- [Shop](${site}/shop)`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
