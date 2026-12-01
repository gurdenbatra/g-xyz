// Everything the garden says, one depth per export. Owner-editable.

export const intro = {
  text: 'I work across mediums and disciplines, currently Civic Tech Lead at',
  link: { label: 'Dark Matter Labs', url: 'https://darkmatterlabs.org/' },
};

// Latest work only. The vine draws how they relate: `from` = a fresh shoot off that project,
// `twin` = grown twined together with it, `ground` = the soil everything roots in.
// `role` is the short line under each name; `about` and `part` are the plant tag that opens on tap or hover.
export interface Project { name: string; what: string; role: string; about: string; part: string; project: string; writeup?: string; from?: string; twin?: string; ground?: boolean }
export const projects: Project[] = [
  // DRAFT (Dino, xCO, Medulla): written from conversation, not the CV. Correct role, about and part.
  { name: 'Dino', what: 'collaborative LLM learning and workflow system', role: 'started it; design and code',
    about: 'A shared space where Dark Matter Labs learns to work with LLMs: prompts, workflows and notes the whole team builds on together.',
    part: 'I started it, and I design and build it. It grew out of the xCO work.', project: 'https://dark-matter-labs.github.io/ino-learning-system/', writeup: 'https://civilizationaloptionality.substack.com/p/how-our-shape-of-collaboration-is', from: 'xCO' },
  { name: 'xCO', what: 'civilisational cascaded risk analysis and capital allocation', role: 'tech and strategy',
    about: 'A way to see how civilisational risks cascade into each other, and where capital could go to meet them early.',
    part: 'I shape the tools and the thinking behind them with the xCO team.', project: 'https://optionality.darkmatterlabs.org/' },
  { name: 'Trees as Infrastructure', what: 'revaluing nature as urban infrastructure', role: 'design technologist',
    about: 'Counts city trees as infrastructure, so they can be valued and funded like roads and pipes.',
    part: 'Product strategy, service design, and map-based apps on location data and impact models.', project: 'https://treesasinfrastructure.com/', writeup: 'https://provocations.darkmatterlabs.org/trees-as-infrastructure-1dd94e1cfedf', twin: 'CircuLaw' },
  { name: 'CircuLaw', what: 'legal registry to unlock circular economy', role: 'tech lead',
    about: 'An open registry of the laws Dutch governments already have that can speed up a circular economy.',
    part: 'I helped start it, coded and launched the open-source Next.js app, and now lead its tech and a growing team.', project: 'https://www.circulaw.nl/', writeup: 'https://provocations.darkmatterlabs.org/circulaw-using-existing-laws-and-regulations-to-accelerate-the-transition-to-a-circular-economy-de4a9ef25bc2' },
  { name: 'Medulla', what: 'community and space in Berlin', role: 'web, tech and hosting',
    about: 'Dark Matter Labs’ home in Berlin: a space and a community where the other projects meet people.',
    part: 'The website, the tech underneath, and a hand in running the place.', project: 'https://medulla.city/', ground: true },
];

// Two root systems, code and design, and what grows where they meet.
// Each knot is one short part of the story; the threads show what feeds what.
// `grows` are the skills that sprout when a knot is opened (keep each under 18 characters).
export const myceliumLede = 'Two root systems, one organism. I code and I design, hands-on in both, and the work I am best at grows where they meet.';
export interface Knot { id: string; name: string; x: number; y: number; note: string; grows: string[] }
export const knots: Knot[] = [
  { id: 'code', name: 'Code', x: 17, y: 10, note: 'It started with a family computer I was allowed to break, and a Logo turtle. Then computer science at Georgia Tech and shipping web and mobile apps in San Francisco.', grows: ['React, Next.js', 'Node backends', 'test automation', 'maps, geodata', 'data viz'] },
  { id: 'design', name: 'Design', x: 80, y: 10, note: 'I left tech to learn it properly: a brand studio in Delhi, New Media at Aalto, service design at Fjord. Research, narrative, visuals, sound and video.', grows: ['service design', 'design research', 'brand, visuals', 'sound, video', 'narrative'] },
  { id: 'meet', name: 'Where they meet', x: 50, y: 44, note: 'Tech teams and design teams speak different languages. I speak both, so an idea can go from a sketch to something people use without getting lost on the way.', grows: ['prototyping', 'creative tech', 'design systems', 'product strategy'] },
  { id: 'ai', name: 'AI in the loop', x: 27, y: 71, note: 'I keep up with the newest AI tools and workflows and build with them every day. The stack matters less now. Knowing what is worth building matters more.', grows: ['LLM systems', 'prompt craft', 'AI workflows', 'Claude Code', 'agents'] },
  { id: 'whole', name: 'The full picture', x: 70, y: 96, note: 'At Dark Matter Labs I was the first coder in. Six years on I carry projects from the grant application to production: strategy, budgets, team and delivery.', grows: ['tech strategy', 'fundraising, bids', 'business models', 'partnerships', 'project lead'] },
];
export const threads: [string, string][] = [
  ['code', 'meet'], ['design', 'meet'], ['meet', 'ai'], ['meet', 'whole'], ['code', 'ai'], ['design', 'whole'],
];

export interface Stratum { place: string; years: string; what: string; story: string }
export const origin: Stratum[] = [
  { place: 'Berlin', years: '2023 to now', what: 'Dark Matter Labs, Medulla', story: 'Leading civic tech for the climate transition: trees, laws and LLMs. Medulla is the room where it all happens.' },
  { place: 'Helsinki', years: '2015 to 2023', what: 'Aalto University, Fjord, Dark Matter Labs', story: 'New Media at Aalto put tech, design and art in one room. Then creative technologist at Fjord, until consultancy wore thin and I joined Dark Matter Labs as its first coder.' },
  { place: 'San Francisco', years: '2013 to 2015', what: 'Redfin', story: 'My first full-time job, testing web and mobile apps at a startup. The tech and design teams spoke different languages. I left to learn the other one.' },
  { place: 'Atlanta', years: '2009 to 2013', what: 'Georgia Tech, computer science', story: 'How a computer works, all the way down to assembly. A final-year class on data visualisation is where design got in.' },
  { place: 'Delhi', years: 'where it starts', what: 'Born and raised', story: 'My dad brought home a computer and let me break it. I learned to fix it, then to move a Logo turtle, then C++.' },
];

// Older work, newest first. It lives on /compost, reached from the heap in the garden.
export interface Compost { name: string; year: number; what: string; url?: string }
export const compost: Compost[] = [
  { name: 'RiskSense', year: 2026, what: 'Citizen-led tools that make compound, cascading risks legible before they become crises.', url: 'https://risk.darkmatterlabs.org/' },
  { name: 'Many-to-Many', year: 2025, what: 'A field guide and platform for multi-partner collaborations that need new models of value, ownership and power.', url: 'https://manytomany.systems/' },
  { name: 'Planetary Compendium', year: 2025, what: 'Case studies on planetary governance, built with the Berggruen Institute.', url: 'https://governtheplanet.org/' },
  { name: 'Sheffield City Goals', year: 2024, what: 'A website connecting citizens with their city’s goals, initiatives and progress.', url: 'https://sheffieldcitygoals.uk/' },
  { name: 'TreesAI Location Based Scoring', year: 2023, what: 'A geospatial tool to assess climate risk and plant the right tree in the right place.', url: 'https://lbs.treesai.org/' },
  { name: 'Life Pact', year: 2023, what: 'Tools and templates for replicating civic sustainability frameworks.', url: 'https://www.lifepactreplication.org/' },
  { name: 'Planetary Civics Inquiry', year: 2023, what: 'A web space for a global inquiry into planetary-scale civic systems.' },
  { name: 'Dark Matter Labs website', year: 2021, what: 'The studio’s site, with a 3D interactive matrix of its ecosystem, work and team.', url: 'https://darkmatterlabs.org/' },
  { name: 'Flux Island', year: 2020, what: 'Website for a month-long student-run art installation and workshop series in Vuosaari, Helsinki.', url: 'https://www.fluxisland.com/2020/' },
];

export interface Spore { title: string; url: string }
const tumblr = 'https://eternalnoises.tumblr.com/post/';
// Artist name, then and maybe still.
export const alias = 'eternal noise of urban existence';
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
  { mag: '×10', name: 'fresh work' },
  { mag: '×100', name: 'how I work' },
  { mag: '×1,000', name: 'my story' },
  { mag: '×10,000', name: 'spores' },
];
