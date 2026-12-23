// /llms.txt: the garden in plain text for AI assistants (llmstxt.org), built from the same data as the page.
import type { APIRoute } from 'astro';
import { intro, projects, knots, origin, alias, art, contact } from '../data/garden';
import { caseStudies } from '../data/work';

const md = (url: string) => (url.startsWith('mailto:') ? url.slice(7) : url);

export const GET: APIRoute = () => {
  const lines = [
    '# Gurden Batra',
    '',
    `> ${intro.text} ${intro.link.label} (${intro.link.url}). Based in Berlin. This is the plain-text version of https://gurden.garden.`,
    '',
    '## Fresh work',
    ...projects.map((p) => `- [${p.name}](${p.project}): ${p.what}. Role: ${p.role}. ${p.story.map((s) => s.text).join(' ')}${p.writeup ? ` Write-up: ${p.writeup}` : ''}`),
    '',
    '## Case studies',
    ...caseStudies.map((c) => `- [${c.name} case study](https://gurden.garden/work/${c.slug}): ${c.summary}`),
    '',
    '## How I work',
    ...knots.map((k) => `- ${k.name}:${k.note ? ` ${k.note}` : ''} Skills: ${k.grows.join(', ')}.`),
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
