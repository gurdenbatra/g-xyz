// Everything the garden says, one depth per export. Owner-editable.

export const intro = {
  text: 'I work across mediums and disciplines, currently Civic Tech Lead at',
  link: { label: 'Dark Matter Labs', url: 'https://darkmatterlabs.org/' },
};

// Latest work only. The vine draws how they relate: `from` = a fresh shoot off that project,
// `twin` = grown twined together with it, `ground` = the soil everything roots in.
// `role` is Gurden's part, shown under the description.
// `story` is a three-slide telling that plays on hover or tap: the need, the project, Gurden's part.
// A slide may name an image in /public/stories (`img`, with `alt`); without one it is words only.
// DRAFT words: from the projects' own pages (Trees: from Gurden's description and CV). Correct freely.
export interface Slide { text: string; img?: string; alt?: string }
export interface Project { name: string; what: string; role: string; story: Slide[]; project: string; writeup?: string; from?: string; twin?: string; ground?: boolean }
export const projects: Project[] = [
  { name: 'Dino', what: 'collaborative LLM learning and workflow system', role: 'strategic owner, coder, designer',
    story: [
      { text: 'Documents die in folders. Decisions live in chat. Every new person starts from zero.' },
      { text: 'Dino gives each person and each team a wiki that an AI keeps in order. You talk to it. It does the filing.', img: 'dino-1.webp', alt: 'A network diagram of personal and team wikis, with arrows showing pages shared between them.' },
      { text: 'I own its strategy, and I design and code it. It is in daily use at Dark Matter Labs.' },
    ], project: 'https://dark-matter-labs.github.io/ino-learning-system/', writeup: 'https://civilizationaloptionality.substack.com/p/how-our-shape-of-collaboration-is', from: 'xCO' },
  { name: 'xCO', what: 'civilisational cascaded risk analysis', role: 'tech and comms lead',
    story: [
      { text: 'Shocks now cascade from one system into the next. The range of futures we can still reach is narrowing.', img: 'xco-1.webp', alt: 'The xCO site opening on the words: Our futures are collapsing.' },
      { text: 'xCO reads those cascading risks and builds options to meet them, with capital, local partners and shared learning.' },
      { text: 'I lead its tech and its communications.', img: 'xco-2.webp', alt: 'An xCO design instrument that grows a branching line pattern from a seed.' },
    ], project: 'https://optionality.darkmatterlabs.org/' },
  { name: 'Trees as Infrastructure', what: 'revaluing nature as urban infrastructure', role: 'tech and strategic lead',
    story: [
      { text: 'Cities lean on trees to cool streets and soak up storms, yet still budget for them as a cost.', img: 'trees-1.webp', alt: 'A street drawing with one tree at its centre, labelled with its benefits: stormwater, cooling, cleaner air, wellbeing.' },
      { text: 'Trees as Infrastructure values urban nature like roads and pipes, with maps and impact models that show what a tree is worth.', img: 'trees-2.webp', alt: 'A TreesAI map of Stuttgart scoring each block for heat risk, beside the data behind the score.' },
      { text: 'I lead its tech and strategy: product, service design and the map-based tools.' },
    ], project: 'https://treesasinfrastructure.com/', writeup: 'https://provocations.darkmatterlabs.org/trees-as-infrastructure-1dd94e1cfedf', twin: 'CircuLaw' },
  { name: 'CircuLaw', what: 'legal registry to unlock circular economy', role: 'tech lead',
    story: [
      { text: 'A circular economy needs rules. Most local governments cannot see which laws they could already use.' },
      { text: 'CircuLaw is an open registry of legal instruments for Dutch governments, across five product chains from construction to plastics.', img: 'circulaw-1.webp', alt: 'A CircuLaw page listing 38 legal instruments for building with timber, with filters by level of government.' },
      { text: 'I helped start it, coded and launched the open-source app, and lead its tech.', img: 'circulaw-2.webp', alt: 'A CircuLaw diagram: the policy cycle drawn as rings, with one phase explained.' },
    ], project: 'https://www.circulaw.nl/', writeup: 'https://provocations.darkmatterlabs.org/circulaw-using-existing-laws-and-regulations-to-accelerate-the-transition-to-a-circular-economy-de4a9ef25bc2' },
  { name: 'Medulla', what: 'community and space in Berlin', role: 'tech and comms',
    story: [
      { text: 'Heat, disruption, crisis: problems no one can solve alone.' },
      { text: 'Medulla is a collaborative space, learning node and community in Berlin, with talks, workshops and desks.', img: 'medulla-1.webp', alt: 'The Medulla site: Working with what lies between us, from the personal to the collective to the systemic.' },
      { text: 'I look after its tech and its communications.' },
    ], project: 'https://medulla.city/', ground: true },
];

// Three root systems, code, design and strategy, with AI running round the loop that joins them.
// Where they meet, in the middle, the network fruits: the work itself, a mushroom.
// Each knot is one short part of the story; the threads show what feeds what.
// `grows` are the skills that sprout when a knot is opened, one per pocket of the web (at most six; long ones wrap).
// DRAFT words in the notes on Code (ontology), Design (more than human), Strategy (business sense) and the
// middle (uncertainty; the squiggle is drawn above it on the page). Correct freely.
export interface Knot { id: string; name: string; x: number; y: number; note?: string; grows: string[] }
export const knots: Knot[] = [
  { id: 'code', name: 'Code', x: 15, y: 9, note: 'Before the code comes the naming: what exists in this system, and how each thing relates to the rest. A clear ontology is what lets people, data and AI agents mean the same thing.', grows: ['full stack development', 'modern web frameworks', 'data analysis and viz', 'ontologies and data models', 'mobile apps', 'maintaining live tools'] },
  { id: 'design', name: 'Design', x: 80, y: 5, note: 'I design for more than the human in front of the screen: for trees, soil and rivers, for neighbours who are not in the room, and for those not born yet. A design answers to all of them.', grows: ['service design', 'interviews and research', 'facilitating workshops', 'speculative and critical design', 'more-than-human design', 'visuals, sound, narrative'] },
  { id: 'meet', name: 'Where they meet', x: 48, y: 47, note: 'Where the work grows. It starts in a tangle, and I am at home there: I stay with the uncertainty until a thread shows, then make something small and test it. After that I keep tending the work: growing what works, composting what has had its time.', grows: ['rapid prototyping', 'testing and validating', 'art and creative tech', 'interaction design', 'design systems', 'project lead'] },
  { id: 'strategy', name: 'Strategy', x: 22, y: 92, note: 'I have worked inside a startup, a global consultancy and a not-for-profit lab, and helped start new ventures. For profit or not, I look for the model that lets a good idea pay its way and stay alive.', grows: ['tech and product strategy', 'systems thinking', 'data justice', 'business models and finance', 'startups and innovation', 'partnerships and talks'] },
  { id: 'ai', name: 'AI in the loop', x: 84, y: 83, note: 'AI runs through all three. I build with the newest tools every day, and they let me take more loops through the tangle, sooner. The stack matters less now. Knowing what is worth building matters more.', grows: ['LLM systems', 'agentic workflows', 'agent harness', 'prompt craft'] },
];
// The loop: the three roots and AI joined in a ring. Every one of them also feeds the middle.
// On the page each thread is drawn as a living hypha (src/lib/weave.ts), not a straight wire.
export const threads: [string, string][] = [
  ['code', 'design'], ['design', 'ai'], ['ai', 'strategy'], ['strategy', 'code'],
  ['code', 'meet'], ['design', 'meet'], ['strategy', 'meet'], ['ai', 'meet'],
];

export interface Stratum { place: string; years: string; what: string; story: string }
export const origin: Stratum[] = [
  { place: 'Berlin', years: '2023 to now', what: 'Dark Matter Labs, Medulla, nextLearning', story: 'Leading civic tech for the climate transition: trees, risk and LLMs. Opening up Dark Matter Labs’ work to wider audiences, and keeping the Medulla space thriving with nextLearning.' },
  { place: 'Helsinki', years: '2015 to 2023', what: 'Aalto University, Fjord, Dark Matter Labs', story: 'New Media Design at Aalto and a Nordic sense of design made me the designer I am today. Fjord showed me how big industries work and go through digital transformation. Then I found Dark Matter Labs, and joined as it moved from being a think tank to prototyping, bringing ideas to life.' },
  { place: 'San Francisco', years: '2013 to 2015', what: 'Redfin, Microsoft', story: 'It started with an internship in the Microsoft PowerPoint team, then my first full-time job, at a startup that let me learn at every stage of the product. San Francisco also opened the door to so many events and people.' },
  { place: 'Atlanta', years: '2009 to 2013', what: 'Georgia Tech', story: 'A holistic bachelor’s education, and learning deeply how a computer actually works.' },
  { place: 'Delhi', years: 'where it starts', what: 'Born and raised', story: 'Where everything began: I broke my first computer, learned to fix it, and wrote my first program in C++.' },
];

// Older work, newest first. It lives on /archive (not linked from anywhere yet).
export interface Archived { name: string; year: number; what: string; url?: string }
export const archive: Archived[] = [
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
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/gurden-batra/' },
  { label: 'GitHub', url: 'https://github.com/gurdenbatra' },
];

export const depths = [
  { mag: '×1', name: 'the garden' },
  { mag: '×10', name: 'fresh work' },
  { mag: '×100', name: 'how I work' },
  { mag: '×1,000', name: 'my story' },
  { mag: '×10,000', name: 'spores' },
];
