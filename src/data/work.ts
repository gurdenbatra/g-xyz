// The case studies under /work, one per project. Owner-editable, like garden.ts.
// `name` must match a project in garden.ts: the live link comes from there.
// A clip is a silent screen recording of the live site: /public/work/<file>.mp4, with <file>.webp as its still.
// `label` says what the clip shows, for the caption and for screen readers. Recorded 23 December 2026.
// `tall` marks a phone recording: 720 by 1566, with <file>-360.webp as its small still.
// `live` replaces the garden's project link, as [label, url].

import { archive } from './garden';

export interface Clip { file: string; label: string; tall?: boolean }
export interface Part { title: string; body: string[]; clip?: Clip; code?: { text: string; caption: string } }
export interface CaseStudy { slug: string; name: string; summary: string; facts: [string, string][]; code: string; live?: [string, string]; clip: Clip; parts: Part[] }

export const caseStudies: CaseStudy[] = [
  {
    slug: 'circulaw',
    name: 'CircuLaw',
    summary: 'An open register of laws that Dutch governments can already use to make their economy circular. I started its tech in 2021, built the first version, and still maintain it.',
    facts: [
      ['Role', 'Tech lead from March 2021 to March 2025. Maintainer since.'],
      ['Team', 'William Felker and Theo Campbell, the two developers I hired, with the City of Amsterdam, Flux Partners and Metabolic.'],
      ['Dates', '2021 to now. The beta went live in February 2023.'],
      ['Stack', 'Next.js, React, Tailwind CSS, Sanity, Algolia and Vercel, in JavaScript.'],
    ],
    code: 'https://github.com/Dark-Matter-Labs/circulaw',
    clip: { file: 'circulaw-register', label: 'The timber construction list on circulaw.nl. Two filters cut 38 instruments to 11, then one is opened.' },
    parts: [
      { title: 'The problem', clip: { file: 'circulaw-diagram', label: 'The same instruments sorted by level of government. A click on a circle or a title filters the list below.' }, body: [
        'Take a policy officer at a Dutch municipality who wants more timber in new buildings. The powers to ask for it may already exist. They are spread over planning law, procurement rules, land policy, subsidies and tax, and nobody has put them in one place.',
        'CircuLaw collects those powers as instruments. Each one records which level of government can use it, the law and article it rests on, and a rating for how feasible it is and how much it can change. The officer picks a theme, filters by their level of government, and reads what they could do on Monday.',
      ] },
      { title: 'An interface decision: diagrams you can click', body: [
        'Three themes came with a diagram of how their instruments fit together. Each box in a diagram had to open its instrument.',
        'One option was an image with an HTML image map over it, plus a script that rescales the click areas on small screens. The other was to redraw each diagram as an SVG in code, with a real link around every box.',
        'The beta launched with image maps. A month later I replaced all three with SVGs, because the click areas failed in Safari. The SVG versions took 429 lines where the image maps took 1,162, and every box became a link that a keyboard can reach. The cost was that a diagram now lived in code, so changing one needed a developer and a deploy.',
      ] },
      { title: 'A technical decision: where the list is built', body: [
        'The instrument list on a theme page was built in the browser by Algolia’s search widget. The HTML that left the server held no instruments, so anything that does not run JavaScript, such as some crawlers and AI assistants, saw an empty page.',
        'I could leave it, build every list at deploy time, or run the first search on the server for each request. Editors change instruments in the CMS at any hour and a webhook updates the search index, so a list built at deploy time would go stale. I chose the server.',
        'That moves one search per page view from the browser to the server, and the page can no longer be prerendered. A 60-second cache takes most of that back. On my machine the first request took about 0.3 seconds and repeats about 15 milliseconds.',
      ] },
      { title: 'What went wrong', body: [
        'That empty HTML was live for more than three years. Several other pages filled in their content in the browser too, and I only fixed them in September 2026. The same pass found a bug in the news archive: it skipped one item and dropped everything after the thirtieth.',
        'The code is still plain JavaScript, about 300 files with no type checking.',
      ] },
      { title: 'What I can show', body: [
        'In December 2026 the register held 270 published instruments across 18 themes and five product chains, plus ten EU laws. About 11,000 people visited in 2026, three in four of them from the Netherlands.',
        'In 2024, ten Dutch public bodies and two universities wrote letters of support for an EU funding bid. The bid was not funded.',
      ] },
      { title: 'Credits', body: [
        'CircuLaw is made by the City of Amsterdam, Dark Matter Labs, Flux Partners and Metabolic, with the partners named on its site. The legal research and the writing are theirs.',
        'William Felker wrote the first commits in 2021. Theo Campbell has written most of the code since 2023: 3,185 of the repository’s 4,777 commits are his. My part was the prototype, the data model, the first version and the launch, then reviewing and merging.',
      ] },
    ],
  },
  {
    slug: 'treesai',
    name: 'Trees as Infrastructure',
    summary: 'Map tools that show a city where its trees do the most good. I have led the project’s tech since 2021. This page goes deep on one tool, the climate risk map I built for Stuttgart, and then shows the others.',
    facts: [
      ['Role', 'Tech and strategy lead since January 2021. I am the risk map’s only developer.'],
      ['Team', 'Led by Dark Matter Labs. Funded by the Stuttgart Climate Innovation Fund and The Nature Conservancy.'],
      ['Dates', 'The project: 2021 to now. The risk map: March 2024 to now.'],
      ['Stack', 'React, Vite, Mapbox GL, Tailwind CSS and Nivo charts, in JavaScript.'],
    ],
    live: ['Live tool', 'https://lbs.treesai.org/'],
    code: 'https://github.com/Dark-Matter-Labs/lbs-interface',
    clip: { file: 'treesai-map', label: 'The live tool. A click on a cell of Stuttgart shows its risk scores, hazard by hazard.' },
    parts: [
      { title: 'The problem', body: [
        'Take someone at the City of Stuttgart who has to decide where new trees go first. Heat, drought, dirty air and flooding do not fall evenly across a city. Neither do the people least able to cope with them.',
        'The tool splits Stuttgart into a grid. Each cell carries a risk score for drought, heat, air pollution and two kinds of flooding, with who lives there and how many trees it already has. The planner clicks a cell and reads the numbers behind its colour. They can narrow the map to the worst fifth of cells, or to cells with many older residents and few trees.',
      ] },
      { title: 'An interface decision: presets, not sliders', clip: { file: 'treesai-filters', label: 'Two filters, each set from a short menu: few trees, and many households in poverty. The map keeps the cells that match.' }, body: [
        'The map has six filters, among them tree population, households in poverty and residents over 65. Each one is a short menu: none, low or high. “High” tree population means more than 100 trees in a cell. “Low” means fewer than 20.',
        'A slider for each number would let a planner ask for “more than 50 trees”. The presets cannot do that. What they give is a question answered in one click. The cost is that the thresholds are fixed in the code, and a planner cannot move them.',
      ] },
      { title: 'A technical decision: build the map once', body: [
        'A planner switches between hazards many times in one sitting. In the first version every switch threw the map away and built a new one. The data layers were added again and the view jumped back to the whole city.',
        'In June 2024 I changed it to create the map once and give each setting its own small effect that changes one property. A hazard switch now repaints the grid and leaves the rest alone. The other route is a React wrapper that hides the map behind components. I used one, react-map-gl, on the Berlin dashboard later that year.',
        'The tradeoff: with one long-lived map, every effect has to wait until the map style has loaded, and switching the background to satellite wipes the layers. The satellite switch was off for four days after this change.',
      ] },
      { title: 'The other tools', clip: { file: 'treesai-berlin', label: 'The tree valuation dashboard for Mierendorff Island in Berlin. It compares four canopy scenarios in a table, a chart and a map.' }, body: [
        'The risk map is one of several tools. The Berlin dashboard values the street trees along a planned tram line on Mierendorff Island and compares four canopy scenarios over ten years. I built it from November 2024. Local advocacy groups use it to argue for cutting fewer trees. The valuation behind it is the team’s work, commissioned by The Nature Conservancy in Europe.',
        'I built the project website too, and most of the code of the registry where cities list their nature projects. A first prototype of a tree benefits calculator, built for the Federation of Canadian Municipalities, is public. Its benefit numbers are simplified, and the prototype says so.',
      ] },
      { title: 'What went wrong', body: [
        'For the first three months each filter replaced the last one, so two filters never worked together. In October 2024 I rebuilt them as one expression made from all six.',
        'The info panel had grown to 2,295 lines in one component, with each hazard pasted from the last. It is now 161 lines that read from one config file.',
      ] },
      { title: 'What I can show', body: [
        'The tool is live in German and English, and its code is public. The City of Stuttgart used it when setting its planting priorities. I presented it at MozFest House Amsterdam in 2024.',
        'What I cannot show is how many people use either tool, or a tree that was planted or kept because of one.',
      ] },
      { title: 'Credits', body: [
        'Trees as Infrastructure is a Dark Matter Labs project. The risk scores follow the IVAVIA method for vulnerability assessment. The project’s impact modelling uses GUS, an open model by Lucid Minds.',
        'The interface code is mine. Since December 2026 some of its commits are by Claude Code, working with me.',
      ] },
    ],
  },
  {
    slug: 'dino',
    name: 'Dino',
    summary: 'A system that gives each person and team a wiki that Claude keeps in order. Nothing the AI writes is saved until a person says yes. I designed and built its infrastructure, pairing with Claude Code.',
    facts: [
      ['Role', 'I designed and built the infrastructure. I wrote 248 of the 253 commits in the public template.'],
      ['Team', 'The mission and the practice it serves are colleagues’ work. Colleagues at Dark Matter Labs and xCO use it daily and find its bugs.'],
      ['Dates', '2026 to now. A first version in March, the wikis since July.'],
      ['Stack', 'Plain text files in git, Python tools, GitHub Actions and Claude Code skills.'],
      ['Name', 'Dark Matter Labs writes it d.INO. It began as the learning system of xCO.'],
    ],
    live: ['Project page', 'https://dark-matter-labs.github.io/ino-learning-system/'],
    code: 'https://github.com/Dark-Matter-Labs/llm-wiki-template',
    clip: { file: 'dino-page', label: 'The public project page. Its opening drawing shows personal wikis, a team commons, and what is shared between them. The real wikis are private.' },
    parts: [
      { title: 'The problem', body: [
        'Take a strategist at Dark Matter Labs with no technical background. Their reports sit in folders and their decisions sit in chat. An AI could read all of it and keep notes. But they have no way to check what it wrote, and no reason to trust it unchecked.',
        'Dino gives that person a wiki. They hand in sources and ask questions. Claude reads, writes the pages and files them. Every change it makes is a proposal, and the person decides whether it is saved.',
      ] },
      { title: 'An interface decision: where the yes happens', body: [
        'The first design used the tool developers already have. Claude opened a pull request on GitHub, and the owner went there to approve it.',
        'It did not work. Finished work piled up unsaved. Nobody had refused any of it. Nobody had been asked in a place they would see.',
        'The options were to save without asking, to keep sending people to GitHub, or to ask inside the conversation. I chose the last. When the work is done Claude says what changed in plain words and asks once: “Shall I merge this?” It adds what that means: “That saves it into your wiki.” The pull request still exists, as the record and the undo.',
        'The cost: a yes to a summary is weaker than reading the change. So automatic checks run on every change, and Claude may not offer a yes on one that clashes with newer work. A colleague found that gap in October. An unanswered question is allowed too. The work waits, and the next session opens by listing it.',
      ] },
      { title: 'Where a person corrects it', body: [
        'Approval is one half. The other is what happens when the AI is out of date. On 3 December 2026 it checked 27 older pages in one wiki against what their owner thinks now. It found 16 still matched and fixed 5. The other 6 it sent to the owner to decide, and a week later the owner had accepted all six.',
        'When an owner keeps making the same correction, Claude offers to turn it into a skill: a written way of working it follows from then on. That waits for a yes as well.',
      ] },
      { title: 'A technical decision: what may leave a wiki', body: [
        'Every page has a visibility: private, internal, unlisted or public. Everything starts private. A script decides which pages travel to colleagues and which reach the web.',
        'The first version of that script hid the pages marked private. A review on 29 September 2026 showed the hole. A page labelled “Private” with a capital letter, or with a typo, matched nothing and would have been published. I turned the rule round: a page now travels only when its label is one the script admits by name.',
        'The cost is the opposite mistake. A mistyped “public” now hides a page its owner wanted out. A separate check refuses unknown labels, so the owner hears about it.',
      ], code: { caption: 'From tools/export.py in the public template. Contact notes under crm/ never travel, whatever their label.', text: `def _admitted(slug, node, admitted):
    if slug == "crm" or slug.startswith("crm/"):
        return False
    return node.get("visibility") in admitted

hidden_slugs = {s for s, n in nodes.items() if not _admitted(s, n, admitted)}` } },
      { title: 'Nest', clip: { file: 'dino-nest-home', label: 'Nest in its demo mode. The person, the repair café and every page are invented, so no real wiki is shown.' }, body: [
        'A wiki in git is hard to glance at. Nest is a web page where a person sees their wikis in one place: what changed, what their teams are working on, and what to ask Claude next.',
      ] },
      { title: 'The phone app', clip: { file: 'dino-phone', tall: true, label: 'The phone app in its demo mode, in the iOS simulator. The conversation and both speakers are invented.' }, body: [
        'The phone app records a conversation, labels the speakers on the phone, and sends the transcript to a wiki as a change to approve. The audio stays on the phone.',
        'I designed and built Nest and the app, pairing with Claude Code. Both are with testers.',
      ] },
      { title: 'What went wrong', body: [
        'I built the first version as a web app with a database. In July 2026 I started again with plain text files in git, which keep every change with who made it and why, and can move to another model or host.',
        'Visibility controls what is published, not who can read. Anyone who can open a wiki’s repository on GitHub can read its private pages. The guide says so in bold, which is a warning and not a fix.',
        'People ran out of tokens in chats that ran for days. Since December Claude suggests a new chat for each task.',
      ] },
      { title: 'What I can show', body: [
        'Counted on 10 and 11 December 2026: 46 wikis, 26 of them personal and 20 shared by a team. They hold 5,867 pages the AI wrote from 2,206 sources people handed in, saved through 4,103 approved changes. In July there were two wikis.',
        'Those counts come from the wikis’ own history and are published on the project page. The wikis are private, so you cannot check them yourself. The template every wiki starts from is public, with its tools and their tests.',
        'I taught most of the wiki owners, many with no technical background, to work this way with Claude Code and git.',
        'What I cannot show is that anyone decided better because of it. The phone app and the home page, Dino Nest, are still with testers.',
      ] },
      { title: 'Credits', body: [
        'Dino is built on the LLM-Wiki pattern described by Andrej Karpathy, with skills inspired by gstack by Garry Tan.',
        'Dino is a team’s work. The mission it serves and the practice of inquiry around it come from colleagues. The infrastructure is my part: I planned the architecture and the interface, and built it pairing with Claude Code. Colleagues at Dark Matter Labs and xCO shaped it by using it. Their wikis and their names are not mine to show.',
      ] },
    ],
  },
];

// Work with no case study yet, for /work and /min. `part` is what I did; each line rests on the repository's history or a public page.
export interface Short { name: string; what: string; part: string; url: string }
const told = (name: string) => {
  const a = archive.find((x) => x.name === name);
  if (!a?.url) throw new Error(`work.ts: "${name}" is not in the archive in garden.ts, or has no link`);
  return { name, what: a.what, url: a.url };
};
export const more: Short[] = [
  { ...told('Many-to-Many'), part: 'I am its only developer, since May 2025.' },
  { ...told('RiskSense'), part: 'I wrote most of its code, in TypeScript with D3.' },
  { ...told('Dark Matter Labs website'), part: 'I built the 3D matrix and its scroll animation by hand in 2024, with CSS transforms and no 3D library.' },
  { name: 'xCO style guide', url: 'https://xco-style-guide.vercel.app', what: 'A living style guide for xCO: the rules for its decks, diagrams, images and tone of voice, with the instruments that make them.', part: 'I designed and built it. One outside organisation has built its site on it.' },
];
