import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const depth = (page: import('@playwright/test').Page, i: number) =>
  page.evaluate((n) => {
    const main = document.getElementById('garden')!;
    window.scrollTo(0, (n * (main.offsetHeight - window.innerHeight)) / 4);
  }, i);

test.describe('Garden microscope', () => {
  test.use({ viewport: { width: 390, height: 844 } }); // mobile first
  // The opening plays once a visit; these tests start as a returning visitor so nothing is mid-animation.
  test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem('gg-seen', '1')); });

  test('welcomes with the title, a one-line intro and a line from the visitor’s own clock', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Gurden’s\s*Garden/);
    await expect(page.getByText(/I work across mediums and disciplines/)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Dark Matter Labs' })).toHaveAttribute('href', 'https://darkmatterlabs.org/');
    await expect(page.getByText(/Poke|Welcome/)).toHaveCount(0);
    // the clock line is there, but hidden until the sun or moon is touched
    await expect(page.locator('[data-weather]')).toHaveText(/where you are/);
    await expect(page.locator('[data-weather]')).toHaveCSS('opacity', '0');
  });

  test('scrolling zooms through all five depths, one in focus at a time', async ({ page }) => {
    await page.goto('/');
    const headings = ['Gurden’s', 'Fresh work', 'How I work', 'My story', 'Spores'];
    for (let i = 0; i < 5; i++) {
      await depth(page, i);
      await expect(page.locator(`#depth-${i}`)).toHaveCSS('opacity', '1', { timeout: 4000 });
      await expect(page.locator(`#depth-${i}`).getByRole('heading').first()).toContainText(headings[i]);
      await expect(page.locator('.rail a[aria-current]')).toHaveAttribute('data-depth', String(i));
      // nothing off-focus is reachable by keyboard or pointer
      expect(await page.locator('.layer:not([inert])').count()).toBe(1);
    }
    await expect(page.locator('[data-mag]')).toHaveText('×10,000');
  });

  test('every depth fits a small phone without clipping', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    for (let i = 0; i < 5; i++) {
      await depth(page, i);
      await expect(page.locator(`#depth-${i}`)).toHaveCSS('opacity', '1', { timeout: 4000 });
      const box = await page.locator(`#depth-${i} .plate`).boundingBox();
      expect(box!.y, `depth ${i} top`).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height, `depth ${i} bottom`).toBeLessThanOrEqual(667);
      expect(box!.x + box!.width, `depth ${i} right`).toBeLessThanOrEqual(375);
    }
  });

  test('projects carry a project link, a write-up and how they relate; the rail jumps between depths', async ({ page, browserName }) => {
    await page.goto('/');
    await page.getByRole('link', { name: '×10, fresh work' }).click();
    await expect(page.locator('#depth-1')).toHaveCSS('opacity', '1', { timeout: 5000 });
    for (const name of ['Dino', 'xCO', 'Trees as Infrastructure', 'CircuLaw', 'Medulla']) await expect(page.locator('#depth-1').getByText(name, { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'CircuLaw project' })).toHaveAttribute('href', 'https://www.circulaw.nl/');
    await expect(page.getByRole('link', { name: 'CircuLaw write-up' })).toHaveAttribute('href', /provocations\.darkmatterlabs\.org/);
    await expect(page.getByRole('link', { name: 'Dino project' })).toHaveAttribute('href', /ino-learning-system/);
    // each project says Gurden's part
    // a project's name opens its three-slide story; a tap elsewhere puts it away
    const dino = page.getByRole('button', { name: 'Dino' });
    await dino.click();
    await expect(dino).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#story-0')).toBeVisible();
    await expect(page.locator('#story-0 .slide.is-on')).toHaveText(/Documents die in folders/);
    await expect(page.locator('#story-0 .slide.is-on')).toHaveText(/You talk to it/, { timeout: 7000 }); // it moves on by itself, unhurried
    await page.locator('#story-0').click(); // a fast reader taps the card to move on
    await expect(page.locator('#story-0 .slide.is-on')).toHaveText(/I own its strategy/);
    await expect(dino).toHaveAttribute('aria-expanded', 'true'); // tapping the card does not close it
    await expect(page.locator('#story-0 .tale-go')).toBeVisible(); // a pinned story ends at the project's door
    await dino.press('ArrowLeft');
    await expect(page.locator('#story-0 .slide.is-on')).toHaveText(/You talk to it/);
    await page.keyboard.press('Escape'); // Escape puts it away and leaves focus on the name
    await expect(page.locator('#story-0')).toBeHidden();
    await expect(dino).toBeFocused();
    if (browserName !== 'webkit') { // Safari's Tab skips buttons and links unless the visitor turns that on
      for (let i = 0; i < 3; i++) await page.keyboard.press('Tab'); // past Dino's two links
      await expect(page.getByRole('button', { name: 'xCO' })).toHaveAttribute('aria-expanded', 'true'); // the next story plays as it gets focus
      await page.mouse.click(5, 300); // a tap elsewhere puts it away
      await expect(page.locator('#story-1')).toBeHidden();
    }
    await expect(page.locator('#depth-1 .role')).toHaveText(['strategic owner, coder, designer', 'tech, brand and story lead', 'tech and strategic lead', 'tech lead, now maintainer', 'tech and comms']);
    // relations are drawn on the vine, not written: a shoot with a bud, a twined strand, roots
    for (const part of ['.vine-shoot', '.vine-bud', '.vine-twine', '.vine-root']) expect(await page.locator(part).count(), part).toBeGreaterThan(0);
    await expect(page.getByText(/grows out of|same seasons|ground it all/)).toHaveCount(0);
  });

  test('links and strata answer the pointer', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 860 }); // a pointer that can hover
    await page.goto('/');
    await depth(page, 1);
    const link = page.getByRole('link', { name: 'CircuLaw project' });
    await expect(link).toHaveCSS('text-underline-offset', '3px');
    await link.hover();
    await expect(link).toHaveCSS('text-underline-offset', '5px'); // the page's own link style must not override the shared hover
    await depth(page, 3);
    await expect(page.locator('#depth-3')).toHaveCSS('opacity', '1', { timeout: 4000 });
    await page.locator('.band--2 summary').hover();
    await expect(page.locator('.band--2')).toHaveCSS('translate', '0px -3px');
  });

  test('the contact bee is reachable at any depth', async ({ page }) => {
    await page.goto('/');
    await depth(page, 3);
    await page.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { (window as any).copiedText = t; } } }); });
    await page.reload();
    await depth(page, 3);
    await page.getByText('Say hello').click();
    const email = page.getByRole('link', { name: /gurden\.batra@gmail\.com/ });
    await expect(email).toHaveAttribute('href', /^mailto:/); // still a real link if the clipboard is refused
    await email.click();
    await expect(page.getByRole('status')).toHaveText('Copied to clipboard');
    expect(await page.evaluate(() => (window as any).copiedText)).toBe('gurden.batra@gmail.com');
  });

  test('mycelium: tapping a knot shows its note; strata: each city opens a story', async ({ page }) => {
    await page.goto('/');
    await depth(page, 2);
    await expect(page.locator('#depth-2')).toHaveCSS('opacity', '1', { timeout: 4000 });
    await expect(page.getByText('something to test')).toBeVisible(); // the middle knot says it with a drawing, not a paragraph
    await page.getByRole('button', { name: 'AI in the loop' }).click();
    await expect(page.getByText('something to test')).toBeHidden();
    // an opened knot sprouts its skills into the network; the others stay folded
    await expect(page.getByText('prompt craft')).toBeVisible();
    await expect(page.getByText('rapid prototyping')).toBeHidden();
    // AI runs round the loop: the four outer threads light, and its own thread to the middle
    await expect(page.locator('.web .thread.is-on')).toHaveCount(5);
    await page.getByRole('button', { name: 'Code', exact: true }).click();
    await expect(page.getByText('full stack development')).toBeVisible();
    await expect(page.getByText(/Naming comes before code/)).toBeVisible();
    await expect(page.getByText('prompt craft')).toBeHidden();
    // where they meet lights the whole network
    await page.getByRole('button', { name: 'Where they meet' }).click();
    await expect(page.locator('.web .thread.is-on')).toHaveCount(await page.locator('.web .thread').count());
    await depth(page, 3);
    await expect(page.locator('#depth-3')).toHaveCSS('opacity', '1', { timeout: 4000 });
    await expect(page.getByText(/Tap a/)).toHaveCount(0);
    // every soil layer clears AAA contrast (7:1), not just AA
    const ratios = await page.locator('.band').evaluateAll((bands) => bands.map((b) => {
      const rgb = (c: string) => c.match(/\d+/g)!.slice(0, 3).map(Number);
      const lum = (c: number[]) => c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
      const cs = getComputedStyle(b), [x, y] = [lum(rgb(cs.color)), lum(rgb(cs.backgroundColor))].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    }));
    for (const r of ratios) expect(r).toBeGreaterThanOrEqual(7); // no instructions: the plus marks and the greeting say it
    await page.getByText('Delhi', { exact: true }).click();
    await expect(page.getByText(/my first program in C\+\+/)).toBeVisible();
    await expect(page.getByText(/keeping the Medulla space thriving/)).toBeHidden(); // one city open at a time
  });

  test('the footer leads to the page that explains how the site is built', async ({ page }) => {
    await page.goto('/');
    await depth(page, 4);
    await expect(page.locator('#depth-4')).toHaveCSS('opacity', '1', { timeout: 4000 });
    await page.getByRole('link', { name: 'How this site is built' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How this site is built');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });

  test('easter egg: tapping the sun turns day to night and back', async ({ page }) => {
    await page.addInitScript(() => { try { if (!sessionStorage.getItem('set')) { localStorage.setItem('gg-daytime', 'light'); sessionStorage.setItem('set', '1'); } } catch { /* ignore */ } });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-daytime', 'day');
    await page.waitForTimeout(400); // let the first frames paint so the scene has a clock
    const sky = async () => page.evaluate(() => {
      const night = document.documentElement.dataset.daytime === 'night';
      const d = new Date(), hour = d.getHours() + d.getMinutes() / 60, arc = ((hour + (night ? 6 : 18)) % 12) / 12;
      return { x: innerWidth * (innerWidth < innerHeight * 0.8 ? 0.08 + arc * 0.74 : arc < 0.5 ? 0.05 + arc * 0.44 : 0.73 + (arc - 0.5) * 0.44), y: innerHeight * (innerWidth < innerHeight * 0.8 ? 0.57 - Math.sin(arc * Math.PI) * 0.08 : 0.3 - Math.sin(arc * Math.PI) * 0.22) };
    });
    let at = await sky();
    await page.mouse.click(at.x, at.y);
    await expect(page.locator('html')).toHaveAttribute('data-daytime', 'night');
    await expect(page.locator('[data-weather]')).toHaveText(/fireflies/);
    await expect(page.locator('[data-weather]')).toHaveCSS('opacity', '1');
    at = await sky();
    await page.mouse.click(at.x, at.y);
    await expect(page.locator('html')).toHaveAttribute('data-daytime', 'day');
  });

  test('spores are unlabelled grains adrift; a button rides back up to the start', async ({ page }) => {
    await page.goto('/');
    await depth(page, 4);
    await expect(page.locator('#depth-4')).toHaveCSS('opacity', '1', { timeout: 4000 });
    await expect(page.getByText('eternal noise of urban existence')).toBeVisible();
    const grain = page.getByRole('link', { name: 'Sound: thurs' });
    await expect(grain).toHaveAttribute('href', 'https://soundcloud.com/enu3/thurs');
    await expect(grain.locator('span')).toBeHidden(); // no label to read
    await expect(grain.locator('svg')).toHaveCSS('opacity', '0.6'); // a faint mark at rest says it is a link
    await grain.focus();
    await expect(grain.locator('svg')).toHaveCSS('opacity', '1'); // a drawn hint of what it carries
    const box = (await grain.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
    await page.getByRole('link', { name: 'Back to the start' }).click();
    await expect(page.locator('#depth-0')).toHaveCSS('opacity', '1', { timeout: 8000 });
  });

  test('scrolling on past the spores bumps the lens into the glass slide', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.locator('#depth-4')).toHaveCSS('opacity', '1', { timeout: 4000 });
    await page.mouse.move(200, 400);
    await page.mouse.wheel(0, 300);
    await expect(page.locator('.stage')).toHaveClass(/is-bonked/);
    await expect(page.locator('[data-bonk]')).toHaveText(/glass slide/);
    await expect(page.locator('[data-mag]')).toHaveText('×∞');
    await expect(page.locator('.stage')).not.toHaveClass(/is-bonked/, { timeout: 5000 }); // and it heals
    await expect(page.locator('[data-mag]')).toHaveText('×10,000');
  });

  test('a refresh keeps the full garden: start-up frames do not count as a slow phone', async ({ page }) => {
    await page.goto('/');
    await page.reload(); // the reported bug: slow first frames after a refresh thinned the garden for good
    await page.waitForTimeout(4500);
    await expect(page.locator('html')).not.toHaveAttribute('data-lite', '');
  });

  test('a phone capped at 30 fps (Low Power Mode) keeps the full garden', async ({ page }) => {
    await page.addInitScript(() => { // steady 33 ms frames, as iOS Low Power Mode gives
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => raf(() => raf(cb)); // every other 60 Hz frame
    });
    await page.goto('/');
    await page.waitForTimeout(5500);
    await expect(page.locator('html')).not.toHaveAttribute('data-lite', '');
  });

  test('the shader behind the drawing compiles and runs without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if ((m.type() === 'error' || /WebGL|GLSL/i.test(m.text())) && !/GL Driver Message .*Performance/.test(m.text())) errors.push(m.text()); }); // driver performance notes are the test machine's, not ours
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page.locator('canvas.lens')).toHaveAttribute('data-lens', 'on');
    await depth(page, 4);
    await expect(page.locator('#depth-4')).toHaveCSS('opacity', '1', { timeout: 4000 });
    expect(errors).toEqual([]);
  });

  test('older work lives on the archive page, which nothing links to for now', async ({ page }) => {
    await page.goto('/archive');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Archive');
    await expect(page.getByRole('link', { name: 'Many-to-Many' })).toHaveAttribute('href', 'https://manytomany.systems/');
    expect(await page.getByRole('listitem').count()).toBeGreaterThanOrEqual(9);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    // unlinked for now: nothing on the home page leads here, not even the heap in the garden
    await page.goto('/');
    await expect(page.locator('a[href="/archive"]')).toHaveCount(0);
    await page.waitForTimeout(400);
    await page.mouse.click(390 * 0.28, 844 * 0.92 - 8);
    await expect(page.locator('html')).toHaveAttribute('data-egg', 'heap'); // it gets turned, it does not navigate
    await expect(page).not.toHaveURL(/archive/);
  });

  test('reduced motion gets the same content as a plain page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/zoom/);
    await expect(page.locator('.scene')).toBeHidden();
    await page.getByRole('heading', { name: 'Spores' }).scrollIntoViewIfNeeded();
    await expect(page.getByRole('link', { name: 'Sound: thurs' })).toBeVisible();
  });

  test('no axe violations, in the microscope and in the plain page', async ({ page }) => {
    await page.goto('/');
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
});

test.describe('First visit', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the garden opens once: letters wave in, then it settles, and a reload skips it', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/opening/);
    await expect(page.locator('.l').first()).toHaveCSS('animation-name', 'wave');
    await page.waitForTimeout(1800);
    await expect(page.locator('.l').last()).toHaveCSS('opacity', '1');
    await expect(page.locator('.hud')).toHaveText(/zoom\s*×1/i);
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/opening/);
  });
});


test('search engines and AI assistants can find and read the garden', async ({ page, request }) => {
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toMatch(/^# Gurden Batra/);
  for (const name of ['Dino', 'xCO', 'Trees as Infrastructure', 'CircuLaw', 'Medulla']) expect(llms).toContain(`[${name}]`);
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://gurden.garden/sitemap.xml');
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('garden/archive</loc>');
  await page.goto('/');
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(person).toMatchObject({ '@type': 'Person', name: 'Gurden Batra', jobTitle: 'Civic Tech Lead' });
  await page.goto('/archive');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('the garden does not link to Work or a case study, and Work reads clean at its own address', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await expect(page.locator('a[href^="/work"]')).toHaveCount(0);
  await page.goto('/work');
  await expect(page).toHaveURL(/\/work\/?$/);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await expect(page.getByRole('heading', { level: 3 }), 'work with no case study yet').toHaveText([/Many-to-Many/, /RiskSense/, /Dark Matter Labs website/, /xCO/]);
  await page.getByRole('link', { name: 'CircuLaw case study' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'CircuLaw' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll on a small phone').toBeLessThanOrEqual(375);
});

test('the minimal page stands alone: the garden does not link to it, search engines skip it, and it reads clean on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await expect(page.locator('a[href^="/min"]')).toHaveCount(0);
  await page.goto('/min');
  await expect(page.getByRole('heading', { level: 1, name: 'Gurden Batra' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('meta[property="og:image"]'), 'its own preview picture').toHaveAttribute('content', /\/og-min\.jpg$/);
  for (const name of ['CircuLaw', 'Trees as Infrastructure', 'Dino']) await expect(page.getByRole('link', { name: `${name} case study` })).toBeVisible();
  await expect(page.getByRole('link', { name: /Many-to-Many/ }), 'work with no case study opens where it lives').toHaveAttribute('href', 'https://manytomany.systems/');
  await expect(page.locator('video'), 'no clips here: they are on the case studies').toHaveCount(0);
  await expect(page.locator('.field pre').last(), 'the meadow is drawn').toHaveText(/[|/\\]/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll on a small phone').toBeLessThanOrEqual(375);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

for (const [slug, name] of [['treesai', 'Trees as Infrastructure'], ['dino', 'Dino']]) {
  test(`the ${name} case study opens from Work, passes axe and fits a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/work');
    await page.getByRole('link', { name: `${name} case study` }).click();
    await expect(page).toHaveURL(new RegExp(`/work/${slug}/?$`));
    await expect(page.locator('.clip video[controls]').first(), 'a clip that plays with JavaScript off').toBeVisible();
    await expect(page.locator('.clip img').first(), 'with a still under it, sharp on a sharp screen').toHaveAttribute('srcset', /-720\.webp 720w, .+\.webp 1440w$/);
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll on a small phone').toBeLessThanOrEqual(375);
  });
}

test('between depths the zoom pill is solid, so words zooming past do not show through it', async ({ page }) => {
  await page.goto('/');
  const hud = page.locator('.hud');
  const paint = () => hud.evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(hud).not.toHaveClass(/is-racking/);
  const seeThrough = await paint();
  await depth(page, 0.5); // halfway from the garden to Fresh work
  await expect(hud).toHaveClass(/is-racking/);
  expect(await paint()).not.toBe(seeThrough);
  await depth(page, 1);
  await expect(hud).not.toHaveClass(/is-racking/);
});
