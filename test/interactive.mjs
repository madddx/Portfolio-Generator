// Themes with a theme.js: the effects really run, react to input, stop when asked, and ship inside the downloaded zip.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
import { serve, installAssetRoutes } from './helpers.mjs';
import { execFileSync } from 'node:child_process'; execFileSync('node', ['test/site-shots.mjs', 'aurora'], { stdio: 'ignore' });   // refresh build/site-test from the latest build
const req = createRequire(import.meta.url), { chromium } = req('playwright');
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const root = path.resolve('build/site-test'), data = JSON.parse(fs.readFileSync(root + '/sample.json', 'utf8'));
const use = (style, mode = 'dark') => { data.design.style = style; data.design.mode = mode; fs.writeFileSync(root + '/portfolio-data.js', 'window.PORTFOLIO_DATA=' + JSON.stringify(data) + ';'); };
const site = await serve(root); const b = await chromium.launch(); const errs = [];
const open = async (ctx, q = '') => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|404/.test(m.text()) && errs.push(m.text())); await p.goto(site.url + '/index.html' + q); if (!q) await p.waitForSelector('.hero-name'); await p.waitForTimeout(900); return p; };
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await installAssetRoutes(ctx);

// Prism: pointer moves the scene, card tilts, button is magnetic
use('prism'); let p = await open(ctx);
await p.mouse.move(100, 120); await p.waitForTimeout(700); const a = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--px'));
await p.mouse.move(1180, 700); await p.waitForTimeout(900); const c = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--px'));
ok(a && c && Math.abs(parseFloat(c) - parseFloat(a)) > .5, `prism: scene follows the cursor (--px ${a.trim()} → ${c.trim()})`);
await p.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; document.querySelector('.proj-card').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(700);
const bb = await (await p.$('.proj-card')).boundingBox(); await p.mouse.move(bb.x + bb.width * .85, bb.y + bb.height * .15); await p.waitForTimeout(400);
const rx = await p.$eval('.proj-card', e => [e.style.getPropertyValue('--rx'), e.style.getPropertyValue('--ry'), e.style.getPropertyValue('--glare')]);
ok(rx[0] !== '0deg' && rx[1] !== '0deg' && rx[2] === '1', 'prism: card under the cursor tilts and glares ' + rx.join(' '));
await p.mouse.move(5, 5); await p.waitForTimeout(300); ok(await p.$eval('.proj-card', e => e.style.getPropertyValue('--glare')) === '0', 'prism: card relaxes when the cursor leaves');
// switching to another theme stops the script and cleans up
await p.close(); p = await open(ctx, '?pf-preview=1'); const send = (style) => p.evaluate(s => { const d = JSON.parse(JSON.stringify(window.PF_LAST || {})); return s; }, style);
const d2 = JSON.parse(JSON.stringify(data)); d2.design.style = 'prism'; await p.evaluate(d => postMessage({ type: 'pf-data', data: d }, '*'), d2); await p.waitForTimeout(1200);
ok(await p.evaluate(() => document.documentElement.style.getPropertyValue('--px') !== ''), 'prism: running in preview mode too');
d2.design.style = 'aurora'; await p.evaluate(d => postMessage({ type: 'pf-data', data: d }, '*'), d2); await p.waitForTimeout(900);
ok(await p.evaluate(() => document.documentElement.style.getPropertyValue('--px') === '' && document.documentElement.getAttribute('data-style') === 'aurora'), 'switching theme stops the old effect and clears its variables');
await p.close();

// Deck: scrolling folds sheets
use('deck'); p = await open(ctx);
await p.evaluate(() => scrollTo(0, 520)); await p.waitForTimeout(500);
const t = await p.$$eval('main > .hero, main > .section', els => els.map(e => e.style.transform).filter(Boolean));
ok(t.length >= 1 && t.some(v => /rotateX/.test(v)), 'deck: sheets tilt as you scroll (' + t.length + ' transformed)');
ok(parseFloat(await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--prog'))) > 0, 'deck: reading progress updates');
await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
ok(await p.$eval('main > .hero', e => e.style.transform === '' ), 'deck: back at the top the sheets sit flat');
await p.close();

// Orbit: carousel cards turn away from the centre; arrow keys browse
use('orbit'); p = await open(ctx);
await p.evaluate(() => document.querySelector('.section--projects').scrollIntoView()); await p.waitForTimeout(700);
const tr = await p.$$eval('.proj-card', els => els.map(e => e.style.transform));
ok(tr.length >= 2 && tr[0] !== tr[1] && /rotateY/.test(tr[1]), 'orbit: neighbouring cards are rotated differently');
const before = await p.$eval('.proj-grid', e => e.scrollLeft); await p.focus('.proj-grid'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900);
ok(await p.$eval('.proj-grid', e => e.scrollLeft) > before + 100, 'orbit: arrow key moves the carousel');
ok(await p.$eval('.proj-grid', e => e.getAttribute('aria-label') && e.tabIndex === 0), 'orbit: carousel is keyboard-focusable and labelled');
await p.close();

// Flux: split name, floating panes, ticker bands, reveals; restored by reduce-motion
use('flux'); p = await open(ctx); await p.waitForTimeout(900);
ok(await p.evaluate(() => document.querySelector('.hero-name').getAttribute('aria-label') && document.querySelectorAll('.hero-name .fx-ch').length > 4), 'flux: name is split into letters and stays labelled');
ok(await p.evaluate(() => document.querySelectorAll('.fx-pane').length >= 3), 'flux: floating panes are built from the content');
const pn0 = await p.$eval('.fx-pane', e => e.style.getPropertyValue('--fx-px')); await p.waitForTimeout(700);
ok(pn0 !== await p.$eval('.fx-pane', e => e.style.getPropertyValue('--fx-px')), 'flux: panes keep drifting');
const bx0 = await p.$eval('.fx-track', e => e.style.transform); await p.waitForTimeout(500);
ok(bx0 !== await p.$eval('.fx-track', e => e.style.transform), 'flux: ticker band moves');
await p.mouse.move(300, 300); await p.waitForTimeout(500);
ok(await p.evaluate(() => [...document.querySelectorAll('.fx-ch')].some(c => parseFloat(c.style.getPropertyValue('--lift')) > .2)), 'flux: letters lift near the cursor');
await p.evaluate(() => document.querySelector('.section--projects').scrollIntoView()); await p.waitForTimeout(1200);
ok(await p.evaluate(() => !document.querySelector('.section--projects .fx-pre')), 'flux: sections slide in when reached');
await p.close();

// Reduce motion: nothing moves
const rm = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); await installAssetRoutes(rm);
for (const s of ['prism', 'deck', 'orbit', 'flux']) { use(s); p = await open(rm); await p.mouse.move(900, 400); await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(600);
  ok(await p.evaluate(() => !document.documentElement.style.getPropertyValue('--px') && !document.documentElement.style.getPropertyValue('--prog') && ![...document.querySelectorAll('main > .section, .proj-card')].some(e => e.style.transform) && !document.querySelector('.fx-pane, .fx-ch, .fx-pre')), s + ': reduce-motion keeps the page still'); await p.close(); }

// the downloaded zip carries theme.js
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ti-')); const dist = await serve(path.resolve('dist')); const g = await (await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true })).newPage();
await g.goto(dist.url + '/generate.html'); await g.waitForSelector('.ed-nav'); await g.evaluate(() => document.getElementById('m-sample').click()); await g.waitForTimeout(800);
await g.click('.ed-link[data-id="design"]'); await g.click('.style:has-text("Orbit")'); await g.waitForTimeout(500);
await g.click('#go-download'); const [dl] = await Promise.all([g.waitForEvent('download'), g.click('button:has-text("Download website")')]); await dl.saveAs(tmp + '/o.zip');
const z = await req('jszip').loadAsync(fs.readFileSync(tmp + '/o.zip')); const names = Object.keys(z.files);
ok(['prism', 'deck', 'orbit', 'flux'].every(id => names.some(n => n.endsWith(`js/themes/${id}.js`))), 'zip includes js/themes for prism, deck, orbit and flux');
ok(!names.some(n => /js\/themes\/(aurora|slate)\.js$/.test(n)), 'themes without a script add no js file');
// and the unzipped site really runs it (files only, no server)
const ex = path.join(tmp, 'site'); for (const n of names) { if (z.files[n].dir) continue; fs.mkdirSync(path.dirname(path.join(ex, n)), { recursive: true }); fs.writeFileSync(path.join(ex, n), await z.files[n].async('nodebuffer')); }
const ef = path.dirname(Object.keys(z.files).find(n => n.endsWith('/index.html'))); const q2 = await ctx.newPage(); await q2.goto('file://' + path.join(ex, ef, 'index.html')); await q2.waitForSelector('.hero-name'); await q2.waitForTimeout(1500);
ok(await q2.evaluate(() => document.documentElement.getAttribute('data-style')) === 'orbit' && await q2.$$eval('.proj-grid > .proj-card', e => e.some(x => x.style.transform)), 'exported site opened from disk runs the orbit script');
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join(';'));
await b.close(); site.srv.close(); dist.srv.close(); console.log(fail ? fail + ' FAILED' : 'all clean'); process.exit(fail ? 1 : 0);
