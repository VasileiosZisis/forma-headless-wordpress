import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { chromium } from 'playwright';

const base = process.env.SMOKE_URL ?? 'http://127.0.0.1:3000';
const screenshotDir = process.env.FORMA_SCREENSHOTS;
const paths = [
  ['/', /Spaces shaped around life/],
  ['/projects', /^Projects$/],
  ['/projects/the-courtyard-house', /^The Courtyard House$/],
  ['/journal', /^Journal$/],
  ['/journal/designing-with-natural-light', /^Designing with Natural Light$/],
];
const sizes = [
  ['desktop', { width: 1440, height: 1000 }],
  ['tablet', { width: 768, height: 1024 }],
  ['mobile', { width: 390, height: 844 }],
];

const browser = await chromium.launch();
try {
  for (const [label, viewport] of sizes) {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', error => faults.push(error.message));
    page.on('console', message => { if (message.type() === 'error') faults.push(message.text()); });

    const titles = new Set();
    for (const [path, heading] of paths) {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200, path);
      const h1 = page.getByRole('heading', { level: 1 });
      assert.match(await h1.innerText(), heading);
      assert.equal(await h1.count(), 1);
      titles.add(await page.title());
      assert.ok(await page.locator('meta[name=description]').getAttribute('content'));
      assert.ok(await page.locator('meta[property="og:title"]').getAttribute('content'));
      assert.ok(await page.locator('link[rel=canonical]').getAttribute('href'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label} overflow on ${path}`);

      const images = await page.locator('main img').all();
      assert.ok(images.length > 0, path + ' images');
      for (const image of images) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
        assert.ok(await image.getAttribute('alt'), path + ' image alternative text');
      }
      await page.evaluate(() => window.scrollTo(0, 0));

      if (label !== 'tablet') {
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        assert.deepEqual(violations.map(({ id, nodes }) => [id, nodes.map(node => node.target)]), [], `${label} axe on ${path}`);
      }
      if (screenshotDir && label !== 'tablet' && (path === '/' || path === '/projects/the-courtyard-house')) {
        await mkdir(screenshotDir, { recursive: true });
        await page.screenshot({ path: resolve(screenshotDir, `${path === '/' ? 'home' : 'project'}-${label}.png`), fullPage: true });
      }
    }

    assert.equal(titles.size, paths.length);
    assert.deepEqual(faults, [], label + ' browser errors');
    if (label === 'desktop') {
      await page.goto(base);
      await page.getByRole('link', { name: 'Explore projects' }).click();
      await page.waitForURL('**/projects');
      assert.equal(await page.locator('main article').count(), 4);
      await page.getByRole('link', { name: /The Courtyard House/ }).click();
      await page.waitForURL('**/projects/the-courtyard-house');
      await page.getByRole('navigation').getByRole('link', { name: 'Journal' }).click();
      await page.waitForURL('**/journal');
      assert.equal(await page.locator('main article').count(), 4);
      await page.getByRole('link', { name: /Designing with Natural Light/ }).click();
      await page.waitForURL('**/journal/designing-with-natural-light');
    }
    if (label === 'mobile') {
      await page.goto(base);
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').innerText(), 'Skip to content');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const menu = page.getByRole('button', { name: 'Menu' });
      assert.equal(await menu.evaluate(button => button === document.activeElement), true);
      assert.notEqual(await menu.evaluate(button => window.getComputedStyle(button).outlineStyle), 'none');
      await page.keyboard.press('Enter');
      const close = page.getByRole('button', { name: 'Close' });
      assert.equal(await close.getAttribute('aria-expanded'), 'true');
      await page.keyboard.press('Escape');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await menu.click();
      await page.getByRole('link', { name: 'Studio', exact: true }).click();
      await page.waitForURL('**/#studio');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
    }
    await context.close();
    console.log(`${label} passed`);
  }

  for (const path of ['/projects/unlisted-slug', '/journal/unlisted-slug']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 404, path);
    assert.match(await response.text(), /Page not found/);
  }
  const sitemap = await (await fetch(base + '/sitemap.xml')).text();
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 11);
  assert.match(sitemap, /\/projects\/the-courtyard-house/);
  assert.match(await (await fetch(base + '/robots.txt')).text(), /Sitemap: .*\/sitemap\.xml/);
  console.log('Missing slugs, sitemap and robots passed');
} finally {
  await browser.close();
}
