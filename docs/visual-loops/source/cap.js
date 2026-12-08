// usage: node cap.js scene lang m fps outdir [single_t]
const { chromium } = require('playwright');
const [scene, lang, m, fps, out, single] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1600 }, deviceScaleFactor: 2 });
  await p.goto(`file:///tmp/loops/${scene}.html?lang=${lang}&m=${m}`);
  await p.waitForFunction(() => window.READY === true);
  const { W, H, DUR } = await p.evaluate(() => ({ W: window.W, H: window.H, DUR: window.DUR }));
  await p.setViewportSize({ width: W, height: H });
  require('fs').mkdirSync(out, { recursive: true });
  if (single !== undefined) {
    for (const t of single.split(',')) { await p.evaluate(t => window.render(t), Number(t)); await p.screenshot({ path: `${out}/t${t}.png` }); }
  } else {
    const n = Math.round(DUR * fps);
    for (let i = 0; i < n; i++) {
      await p.evaluate(t => window.render(t), i / fps);
      await p.screenshot({ path: `${out}/f${String(i).padStart(4, '0')}.png` });
    }
  }
  const errs = [];
  console.log('done', W, H, DUR);
  await b.close();
})();
