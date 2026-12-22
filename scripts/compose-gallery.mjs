import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath, URL } from 'node:url';
import { chromium } from 'playwright';

const root = new URL('../', import.meta.url);
const gallery = new URL('docs/fiverr-gallery/', root);
const sources = new URL('docs/screenshots/', root);
const fonts = new URL('node_modules/@fontsource-variable/', root);

async function dataUrl(directory, filename, mimeType) {
  const file = await readFile(new URL(filename, directory));
  return 'data:' + mimeType + ';base64,' + file.toString('base64');
}

const [displayFont, bodyFont, home, mobile, projects, project, editor] = await Promise.all([
  dataUrl(fonts, 'cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2', 'font/woff2'),
  dataUrl(fonts, 'manrope/files/manrope-latin-wght-normal.woff2', 'font/woff2'),
  ...['home-desktop', 'home-mobile', 'projects-desktop', 'project-desktop', 'wordpress-project']
    .map(name => dataUrl(sources, name + '.png', 'image/png')),
]);

const homeHero = [0, 0, 1440, 745];

function capture(src, originalWidth, crop, x, y, width, label, style = '') {
  const [left, top, cropWidth, cropHeight] = crop;
  const scale = width / cropWidth;
  return `<figure class="capture ${style}" style="left:${x}px;top:${y}px;width:${width}px;height:${cropHeight * scale}px">
    <img alt="${label}" src="${src}" style="width:${originalWidth * scale}px;left:${-left * scale}px;top:${-top * scale}px">
  </figure>`;
}

function heading(title, description) {
  return `<header class="heading"><span class="rule"></span><h1>${title}</h1><p>${description}</p></header>`;
}

const slides = [
  {
    filename: '01-forma-website-showcase.png',
    theme: 'dark showcase',
    content: `<header class="intro">
      <span class="rule"></span>
      <h1><strong>FORMA</strong><span>— Headless WordPress<br>with Next.js</span></h1>
      <p>Architecture &amp; interiors portfolio</p>
      <p class="tech">WordPress REST API <span aria-hidden="true">·</span> ACF Free</p>
    </header>
    ${capture(home, 1440, homeHero, 632, 214, 1192, 'Genuine FORMA desktop homepage hero')}
    <p class="caption at-bottom">Fictional studio and project concepts</p>`,
  },
  {
    filename: '02-forma-dynamic-projects.png',
    theme: 'mist',
    content: heading('Dynamic Project Pages', 'WordPress custom post types and reusable Next.js templates.') + `
    <p class="caption" style="left:96px;top:270px">Projects listing</p>
    <p class="caption" style="left:984px;top:270px">Project detail · The Courtyard House</p>
    ${capture(projects, 1440, [0, 0, 1440, 1000], 96, 316, 840, 'Genuine projects listing with project titles and details')}
    ${capture(project, 1440, [0, 0, 1440, 1165], 984, 316, 840, 'Genuine Courtyard House project detail with location, type and year')}`,
  },
  {
    filename: '03-forma-wordpress-acf.png',
    theme: 'paper',
    content: heading('WordPress CMS + ACF Integration', 'Manage content in WordPress. Render it with Next.js.') + `
    <p class="caption" style="left:96px;top:270px">WordPress · Project details</p>
    <p class="caption" style="left:971px;top:270px">Next.js · The Courtyard House</p>
    ${capture(editor, 1440, [0, 742, 486, 474], 96, 316, 650, 'Genuine WordPress ACF fields for The Courtyard House')}
    <div class="rest"><span>REST API</span><span aria-hidden="true">⟶</span></div>
    ${capture(project, 1440, [52, 224, 790, 664], 971, 316, 853, 'Genuine frontend title, metadata, and image crop from the same project')}`,
  },
  {
    filename: '04-forma-responsive-design.png',
    theme: 'dark',
    content: heading('Responsive Across Devices', 'A consistent experience from desktop to mobile.') + `
    <p class="caption" style="left:96px;top:270px">Desktop · 1440 px</p>
    <p class="caption" style="left:1450px;top:270px">Mobile · 390 px</p>
    ${capture(home, 1440, homeHero, 96, 316, 1260, 'Genuine desktop homepage hero')}
    ${capture(mobile, 390, [0, 0, 390, 754], 1450, 316, 344, 'Genuine mobile homepage hero', 'mobile')}`,
  },
];

const css = `
@font-face { font-family: Cormorant; src: url(${displayFont}) format('woff2'); font-weight: 300 700; }
@font-face { font-family: Manrope; src: url(${bodyFont}) format('woff2'); font-weight: 200 800; }
* { box-sizing: border-box; }
body { margin: 0; width: 1920px; height: 1080px; }
main { position: relative; width: 100%; height: 100%; overflow: hidden;
  --midnight: #142638; --steel: #53758d; --mist: #dce5ec; --paper: #f4f7fa; --copper: #b87952;
  background: var(--paper); color: var(--midnight); font: 550 30px/1.35 Manrope, sans-serif; }
.mist { background: var(--mist); }
.dark { background: var(--midnight); color: var(--paper); }
h1, p, figure { margin: 0; }
h1 { font: 600 92px/.98 Cormorant, Georgia, serif; letter-spacing: -.035em; }
.heading { position: absolute; top: 72px; left: 96px; }
.heading p { margin-top: 15px; }
.rule { display: block; width: 72px; height: 3px; margin-bottom: 20px; background: var(--copper); }
.intro { position: absolute; top: 292px; left: 96px; }
.intro h1 strong { display: block; font-size: 126px; font-weight: 600; letter-spacing: .035em; }
.intro h1 span { display: block; margin-top: 18px; font-size: 54px; letter-spacing: -.028em; }
.intro p { margin-top: 30px; font-size: 24px; color: var(--mist); }
.intro .tech { margin-top: 15px; font-size: 20px; font-weight: 750; }
.intro .tech span { color: var(--copper); margin-inline: 5px; }
.caption { position: absolute; font-size: 22px; font-weight: 750; letter-spacing: .025em; }
.at-bottom { left: 96px; bottom: 86px; color: var(--mist); font-size: 19px; }
.capture { position: absolute; overflow: hidden; background: var(--paper);
  outline: 1px solid color-mix(in srgb, var(--steel) 42%, transparent);
  box-shadow: 0 16px 38px #14263827; }
.dark .capture { outline-color: #dce5ec55; box-shadow: 0 16px 42px #050f1d6b; }
.capture img { position: absolute; max-width: none; display: block; }
.capture.mobile { outline: 2px solid var(--steel); border-radius: 12px; }
.rest { position: absolute; left: 762px; top: 552px; width: 192px; text-align: center;
  font-size: 22px; font-weight: 800; }
.rest span { display: block; }
.rest span + span { font-size: 62px; line-height: 1; color: var(--copper); }
`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await mkdir(gallery, { recursive: true });

  for (const { filename, theme, content } of slides) {
    await page.setContent(`<!doctype html><html lang="en"><title>FORMA gallery</title>
      <style>${css}</style><main class="${theme}">${content}</main></html>`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => image.decode()));
    });
    await page.screenshot({ path: fileURLToPath(new URL(filename, gallery)), animations: 'disabled' });
  }

  await page.setContent(`<!doctype html><title>FORMA homepage crop</title>
    <style>body{margin:0}img{display:block;width:1440px}</style>
    <img src="${home}" alt="Genuine FORMA desktop homepage capture">`);
  await page.locator('img').evaluate(image => image.decode());
  await page.screenshot({
    path: fileURLToPath(new URL('home-hero-desktop.png', sources)),
    clip: { x: 0, y: 0, width: 1440, height: 745 },
  });
} finally {
  await browser.close();
}
