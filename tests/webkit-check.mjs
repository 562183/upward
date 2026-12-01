// Loads the live site in WebKit (Safari's engine) and Chromium, records errors, hangs and scrolling.
import { webkit, chromium } from 'playwright';
import fs from 'node:fs';
const SITE = process.env.SITE || 'https://upward-hikes.netlify.app';
const PAGES = ['/', '/trails', '/planner/tmb?days=10', '/gear', '/about'];
fs.mkdirSync('results', { recursive: true });
const log = [];
const L = (...a) => { const s = a.join(' '); console.log(s); log.push(s); };
for (const [name, type] of [['webkit', webkit], ['chromium', chromium]]) {
  const browser = await type.launch();
  for (const path of PAGES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const msgs = [];
    page.on('console', m => msgs.push(`[${m.type()}] ${m.text()}`.slice(0, 400)));
    page.on('pageerror', e => msgs.push(`[pageerror] ${e.message}\n${(e.stack || '').slice(0, 800)}`));
    page.on('crash', () => msgs.push('[CRASH] page crashed'));
    let status = 'ok';
    try {
      await page.goto(SITE + path, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(5000);
      const t0 = Date.now();
      const r = await Promise.race([
        page.evaluate(() => { window.scrollTo(0, 2000); return { y: scrollY, h: document.documentElement.scrollHeight, nodes: document.querySelectorAll('*').length }; }),
        new Promise(res => setTimeout(() => res('HUNG: main thread did not respond within 8s'), 8000)),
      ]);
      status = typeof r === 'string' ? r : `responsive in ${Date.now() - t0}ms, scrollY=${r.y}, height=${r.h}, nodes=${r.nodes}`;
      if (typeof r !== 'string') {
        await page.waitForTimeout(800);
        await page.screenshot({ path: `results/${name}${path.replace(/[^a-z0-9]+/gi, '_')}.png` }).catch(() => {});
      }
    } catch (e) { status = 'ERROR ' + e.message.split('\n')[0]; }
    L(`\n=== ${name} ${path}: ${status}`);
    msgs.slice(0, 40).forEach(m => L('   ' + m));
    await page.close().catch(() => {});
  }
  await browser.close();
}
fs.writeFileSync('results/report.txt', log.join('\n'));
