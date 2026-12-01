// /llms.txt: the garden in plain text for AI assistants (llmstxt.org), built from the same data as the page.
import type { APIRoute } from 'astro';
import { intro, projects, myceliumLede, knots, origin, alias, art, contact } from '../data/garden';

const md = (url: string) => (url.startsWith('mailto:') ? url.slice(7) : url);

export const GET: APIRoute = () => {
  const lines = [
    '# Gurden Batra',
    '',
    `> ${intro.text} ${intro.link.label} (${intro.link.url}). Based in Berlin. This is the plain-text version of https://gurden.garden.`,
    '',
    '## Fresh work',
    ...projects.map((p) => `- [${p.name}](${p.project}): ${p.what}. ${p.about} Gurden's part (${p.role}): ${p.part}${p.writeup ? ` Write-up: ${p.writeup}` : ''}`),
    '',
    '## How I work',
    myceliumLede,
    ...knots.map((k) => `- ${k.name}: ${k.note} Skills: ${k.grows.join(', ')}.`),
    '',
    '## My story',
    ...origin.map((o) => `- ${o.place} (${o.years}): ${o.what}. ${o.story}`),
    '',
    `## Art, as "${alias}"`,
    ...art.flatMap((g) => g.items.map((s) => `- [${g.kind}: ${s.title}](${s.url})`)),
    '',
    '## Contact',
    ...contact.map((c) => `- ${c.label}: ${md(c.url)}`),
    '',
    '## Optional',
    '- [How this site is built](https://gurden.garden/built-with)',
    '- [Source code](https://github.com/gurdenbatra/g-xyz)',
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
