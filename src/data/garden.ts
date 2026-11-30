// Everything the garden says, one depth per export. Owner-editable.
// `draft: true` marks placeholder copy waiting for Gurden's own notes.

export const intro =
  'I’m Gurden Batra — Civic Tech Lead at Dark Matter Labs, and a maker of code, poems, sound and moving image.';

export interface Project { name: string; tags: string[]; project?: string; dm?: string; draft?: boolean }
export const projects: Project[] = [
  { name: 'Dino', tags: ['notes coming'], draft: true },
  { name: 'xCO', tags: ['LLM', 'organisational learning', 'agents'], project: 'https://dark-matter-labs.github.io/ino-learning-system/', dm: 'https://darkmatterlabs.org/' },
  { name: 'TreesAI', tags: ['climate', 'geospatial', 'urban forests'], project: 'https://lbs.treesai.org/', dm: 'https://darkmatterlabs.org/' },
  { name: 'CircuLaw', tags: ['legal', 'circular economy', 'open source'], project: 'https://www.circulaw.nl/', dm: 'https://darkmatterlabs.org/initiatives/circulaw' },
  { name: 'Medulla', tags: ['community', 'Berlin', 'web'], project: 'https://medulla.city/', dm: 'https://darkmatterlabs.org/' },
];

export interface Thread { name: string; note: string }
// DRAFT — built from the CV; replace with Gurden's own account of the strategic work.
export const strategy: Thread[] = [
  { name: 'Running Dm', note: 'Keeping the organisation itself working — IT, tools, strategy and bids.' },
  { name: 'Civic Tech Studio', note: 'Leading the studio that designs, builds and ships Dm’s digital work.' },
  { name: 'xCO', note: 'How an organisation remembers and learns, with models keeping the memory.' },
  { name: 'Across projects', note: 'Ideas from zero to one, partners held, services designed.' },
];

export interface Stratum { place: string; years: string; what: string }
export const origin: Stratum[] = [
  { place: 'Berlin', years: '2020 – now', what: 'Dark Matter Labs' },
  { place: 'Helsinki', years: '2015 – 20', what: 'Aalto University, M.S. New Media Design · Helvar · Fjord' },
  { place: 'San Francisco', years: '2012 – 14', what: 'Microsoft · Redfin' },
  { place: 'Atlanta', years: '2009 – 13', what: 'Georgia Tech, B.S. Computer Science' },
  { place: 'Delhi', years: 'origin', what: 'Born and raised' },
];

export interface Spore { title: string; url: string }
const tumblr = 'https://eternalnoises.tumblr.com/post/';
export const art: { kind: string; items: Spore[] }[] = [
  { kind: 'Poems', items: [
    { title: 'A sudden shake', url: tumblr + '45272329680/a-sudden-shake-a-sudden-glimpse-of-the-sunny' },
    { title: 'Speak to me / Breathe', url: tumblr + '46318291529/speak-to-mebreathe-before-everything-theres-a' },
    { title: 'A rainy day', url: tumblr + '47977049691/a-rainy-day' },
    { title: 'Devices, devices — so many', url: tumblr + '79533774836/devices-devices-so-many-devices-packed-full-with-a' },
    { title: 'X-posted from the past', url: tumblr + '95790394093/x-posted-from-the-past' },
    { title: 'A lover’s sight', url: tumblr + '119876957488/a-lovers-sight-in-broad-daylight-hungry-man-for' },
    { title: 'Devices, devices — what have you done', url: tumblr + '188761229268/devices-devices-what-have-you-done-from-keeping-us' },
    { title: 'All my productivity is one less opened tab', url: tumblr + '189643383973/all-my-productivity-is-one-less-opened-tab' },
  ] },
  { kind: 'Sound', items: [
    { title: 'thurs', url: 'https://soundcloud.com/enu3/thurs' },
    { title: 'wz-1', url: 'https://soundcloud.com/enu3/wz-1' },
  ] },
  { kind: 'Moving image', items: [
    { title: 'I', url: 'https://www.instagram.com/p/DVWxWssDTn4/' },
    { title: 'II', url: 'https://www.instagram.com/p/B_FMzuqj-tQ/' },
    { title: 'III', url: 'https://www.instagram.com/p/BuWsstRBGSX/' },
  ] },
];

export const contact = [
  { label: 'gurden@darkmatterlabs.org', url: 'mailto:gurden@darkmatterlabs.org' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/gurdenbatra' },
  { label: 'GitHub', url: 'https://github.com/gurdenbatra' },
];

export const depths = [
  { mag: '×1', name: 'The garden' },
  { mag: '×10', name: 'What’s growing' },
  { mag: '×100', name: 'The mycelium' },
  { mag: '×1,000', name: 'The strata' },
  { mag: '×10,000', name: 'Spores' },
];
