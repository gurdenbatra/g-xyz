// Everything the garden says, one depth per export. Owner-editable.
// `draft: true` marks placeholder copy waiting for Gurden's own notes.

export const intro =
  'I’m Gurden. I lead civic tech at Dark Matter Labs in Berlin, and make poems, sound and video on the side.';

export interface Project { name: string; tags: string[]; project?: string; dm?: string; draft?: boolean }
export const projects: Project[] = [
  { name: 'Dino', tags: ['shared LLM workspace for Dm', 'in the making'], draft: true },
  { name: 'xCO', tags: ['LLM', 'organisational learning', 'agents'], project: 'https://dark-matter-labs.github.io/ino-learning-system/', dm: 'https://darkmatterlabs.org/' },
  { name: 'TreesAI', tags: ['climate', 'geospatial', 'urban forests'], project: 'https://lbs.treesai.org/', dm: 'https://darkmatterlabs.org/' },
  { name: 'CircuLaw', tags: ['legal', 'circular economy', 'open source'], project: 'https://www.circulaw.nl/', dm: 'https://darkmatterlabs.org/initiatives/circulaw' },
  { name: 'Medulla', tags: ['community', 'Berlin', 'web'], project: 'https://medulla.city/', dm: 'https://darkmatterlabs.org/' },
];

// How the work actually connects. Each knot is something I do; the threads
// between them are why it compounds. DRAFT copy from the CV, to be rewritten by Gurden.
// `core` marks the knots Gurden would happily do all day; the page draws them solid.
export interface Knot { id: string; name: string; x: number; y: number; note: string; core?: boolean }
export const knots: Knot[] = [
  { id: 'keep', name: 'Keep Dm running', x: 21, y: 12, note: 'I run IT for Dm. Accounts, security, the tools everyone logs into. Nobody notices until it breaks.' },
  { id: 'win', name: 'Win the work', x: 75, y: 8, note: 'Strategy, bids, budgets, partner calls. A lot of projects start as a document I helped write.' },
  { id: 'shape', name: 'Shape the idea', x: 52, y: 36, core: true, note: 'My favourite part. A half-formed idea, a whiteboard, and by Friday a prototype people can poke at.' },
  { id: 'build', name: 'Build it', x: 24, y: 62, core: true, note: 'Design and code together, front to back. These days that includes a lot of LLMs, like Dino, which the whole of Dm shares.' },
  { id: 'ship', name: 'Ship and tell', x: 77, y: 60, note: 'Running the project, getting it live, writing about it, and staying around when partners have questions.' },
  { id: 'remember', name: 'Keep learning', x: 50, y: 90, note: 'Whatever came out in tech this month, I have probably broken it already. xCO is that habit turned into a tool for organisations.' },
];
export const threads: [string, string][] = [
  ['win', 'shape'], ['keep', 'shape'], ['shape', 'build'], ['shape', 'ship'],
  ['keep', 'build'], ['build', 'ship'], ['build', 'remember'], ['ship', 'remember'],
];

// `draft: true` = story written for Gurden, not by him. The others are his own lines.
export interface Stratum { place: string; years: string; what: string; story: string; draft?: boolean }
export const origin: Stratum[] = [
  { place: 'Berlin', years: '2020 to now', what: 'Dark Matter Labs', story: 'Came for the civic tech, stayed for the strange questions. Six years in and the job description still changes every spring.', draft: true },
  { place: 'Helsinki', years: '2015 to 2020', what: 'Aalto University, then Helvar and Fjord', story: 'Where code became a design material for me. Finnish silence taught me to listen before designing.' },
  { place: 'San Francisco', years: '2012 to 2014', what: 'Microsoft, then Redfin', story: 'I tested other people’s software for a living. You learn what breaks, and who notices first.', draft: true },
  { place: 'Atlanta', years: '2009 to 2013', what: 'Georgia Tech, computer science', story: 'First program that worked: a circle. Java. Beige monitor.' },
  { place: 'Delhi', years: 'where it starts', what: 'Born and raised', story: 'Grew up between languages. The mango tree in the backyard never stopped surprising me.' },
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
  { mag: '×1', name: 'the garden' },
  { mag: '×10', name: 'what’s growing' },
  { mag: '×100', name: 'the mycelium' },
  { mag: '×1,000', name: 'the strata' },
  { mag: '×10,000', name: 'spores' },
];
