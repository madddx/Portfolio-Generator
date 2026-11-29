// Regenerates every picture used in README.md  →  docs/img/    (run:  npm run build && node tools/docs-shots.mjs)
// Needs Playwright (global) and the devDependencies (offline fonts). Not part of the deploy.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const { serve, installAssetRoutes } = await import('../test/helpers.mjs');
import { execFileSync } from 'node:child_process'; execFileSync('node', ['test/site-shots.mjs', 'aurora'], { stdio: 'ignore' });   // refresh build/site-test from the latest build
const IMG = 'docs/img', TMP = 'build/docs'; fs.mkdirSync(IMG + '/themes', { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 }); await installAssetRoutes(ctx);
const { srv, url } = await serve(path.resolve('dist'));
const shot = (p, name, opts = {}) => p.screenshot({ path: `${TMP}/${name}.png`, ...opts });

// landing
let p = await ctx.newPage(); await p.goto(url + '/index.html'); await p.waitForSelector('.theme'); await p.waitForTimeout(1600); await shot(p, 'landing');
await p.evaluate(() => document.getElementById('more-themes').scrollIntoView()); await p.waitForTimeout(500); await shot(p, 'landing-themes'); await p.close();

// generator
p = await ctx.newPage(); await p.goto(url + '/generate.html'); await p.waitForSelector('.ed-nav'); await p.waitForTimeout(800);
await p.evaluate(() => document.getElementById('m-sample').click()); await p.waitForTimeout(1500); await shot(p, 'generator-you');
await p.click('.ed-link[data-id="projects"]'); await p.waitForTimeout(900); await shot(p, 'generator-projects');
await p.click('.ed-link[data-id="design"]'); await p.waitForTimeout(1200); await shot(p, 'generator-style');
await p.click('#go-download'); await p.waitForTimeout(900); await shot(p, 'generator-download');
await p.evaluate(() => { document.getElementById('menu').open = true; }); await p.waitForTimeout(300); await shot(p, 'generator-menu', { clip: { x: 0, y: 0, width: 760, height: 330 } }); await p.close();

// admin (from the example site the end-to-end test made)
const ex = await serve(path.resolve('dist/example-site')); p = await ctx.newPage(); await p.goto(ex.url + '/admin.html'); await p.waitForSelector('.ed-nav'); await p.waitForTimeout(1800); await shot(p, 'admin'); await p.close(); ex.srv.close();

// gallery
p = await ctx.newPage(); await p.goto(url + '/gallery.html'); await p.waitForSelector('.gal-card'); await p.waitForTimeout(3500); await shot(p, 'gallery'); await p.close();

// every theme, light + dark (the real sample site)
const root = path.resolve('build/site-test'); const data = JSON.parse(fs.readFileSync(root + '/sample.json', 'utf8')); const ids = JSON.parse(fs.readFileSync('dist/themes/index.json', 'utf8')).themes.map(t => t.id);
const site = await serve(root);
for (const id of ids) for (const mode of ['light', 'dark']) {
  data.design.style = id; data.design.mode = mode; fs.writeFileSync(root + '/portfolio-data.js', 'window.PORTFOLIO_DATA=' + JSON.stringify(data) + ';');
  const q = await ctx.newPage(); await q.goto(site.url + '/index.html'); await q.waitForSelector('.hero-name'); await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(1700); await shot(q, `theme-${id}-${mode}`); await q.close();
}
site.srv.close();

// two diagrams drawn as HTML
const card = (title, body) => `<!doctype html><meta charset=utf-8><style>*{box-sizing:border-box}body{margin:0;padding:28px;background:#f4f5f7;font:15px/1.5 system-ui,Segoe UI,sans-serif;color:#161a22;width:1100px}h1{font-size:20px;margin:0 0 18px}.row{display:flex;gap:14px;align-items:stretch}.box{flex:1;background:#fff;border:1px solid #e2e5ea;border-radius:14px;padding:16px}.box b{display:block;margin-bottom:4px}.box small{color:#667085}.n{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#2f4bff;color:#fff;font-weight:700;margin-bottom:8px}.arrow{align-self:center;font-size:22px;color:#98a2b3}code{background:#eef0f4;padding:1px 6px;border-radius:5px}pre{margin:0;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace;background:#fff;border:1px solid #e2e5ea;border-radius:14px;padding:18px 22px}.new{color:#2f4bff;font-weight:700}.dim{color:#98a2b3}</style><h1>${title}</h1>${body}`;
const flow = card('How it fits together', `<div class="row"><div class="box"><span class="n">1</span><b>You (owner)</b><small>Put the project on GitHub. Vercel builds it and gives you one link.</small></div><div class="arrow">→</div><div class="box"><span class="n">2</span><b>Visitor</b><small>Opens your link, fills in the form, picks a theme, downloads a zip.</small></div><div class="arrow">→</div><div class="box"><span class="n">3</span><b>Visitor publishes</b><small>Puts the unzipped folder on any host. Edits later in <code>admin.html</code>.</small></div><div class="arrow">→</div><div class="box"><span class="n">4</span><b>New theme out?</b><small>They re-open their zip in your generator, pick it, download again.</small></div></div>`);
const tree = card('Add a theme: one folder', `<pre>themes/
├── aurora/
├── bloom/
├── <span class="new">sunrise/            ← your new theme</span>
│   ├── theme.css       <span class="dim">the look (colours for light and dark, fonts, layout)</span>
│   ├── theme.json      <span class="dim">name, one-line description, release date, accent colour</span>
│   └── thumb.svg       <span class="dim">the small picture shown on the theme cards</span>
└── terminal/

<span class="dim">upload the folder to GitHub  →  Vercel checks it and rebuilds  →  it appears for everyone</span></pre>`);
for (const [n, h] of [['diagram-flow', flow], ['diagram-theme-folder', tree]]) { const q = await ctx.newPage(); await q.setViewportSize({ width: 1160, height: 400 }); await q.setContent(h); await q.waitForTimeout(200); const el = await q.$('body'); await el.screenshot({ path: `${TMP}/${n}.png` }); await q.close(); }
srv.close(); await b.close();

// convert to compact JPG/PNG with PIL
import { spawnSync } from 'node:child_process';
const py = `
import glob,os
from PIL import Image
T,I='${TMP}','${IMG}'
for f in glob.glob(T+'/theme-*.png'):
    n=os.path.basename(f)[6:-4]; Image.open(f).convert('RGB').resize((800,500),Image.LANCZOS).save(f'{I}/themes/{n}.jpg',quality=82,optimize=True)
for n in ['landing','landing-themes','generator-you','generator-projects','generator-style','generator-download','admin','gallery']:
    Image.open(f'{T}/{n}.png').convert('RGB').save(f'{I}/{n}.jpg',quality=84,optimize=True)
for n in ['generator-menu','diagram-flow','diagram-theme-folder']:
    Image.open(f'{T}/{n}.png').save(f'{I}/{n}.png',optimize=True)
# montages
ids=[os.path.basename(f)[:-10] for f in sorted(glob.glob(I+'/themes/*-light.jpg'))]
for mode in ['light','dark']:
    W,H=480,300; cols=2; rows=(len(ids)+1)//2; s=Image.new('RGB',(cols*W+(cols+1)*12,rows*H+(rows+1)*12),'#f4f5f7')
    for i,t in enumerate(ids): s.paste(Image.open(f'{I}/themes/{t}-{mode}.jpg').resize((W,H),Image.LANCZOS),(12+(i%cols)*(W+12),12+(i//cols)*(H+12)))
    s.save(f'{I}/themes-{mode}.jpg',quality=82,optimize=True)
`;
const r = spawnSync('python3', ['-I', '-c', py], { stdio: 'inherit' }); if (r.status) process.exit(r.status);
console.log('docs images written to ' + IMG);
