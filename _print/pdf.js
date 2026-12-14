// node _print/pdf.js [--shots dir]  ->  Arav-Jivani-Portfolio.pdf at the site root (and page previews)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const src = 'file://' + path.join(__dirname, 'portfolio.html');
  const out = path.join(__dirname, '..', 'Arav-Jivani-Portfolio.pdf');
  const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1056, height: 816 } });
  await p.goto(src, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  if (shots) {
    const n = await p.locator('.page').count();
    for (let i = 0; i < n; i++) await p.locator('.page').nth(i).screenshot({ path: path.join(shots, 'p' + String(i + 1).padStart(2, '0') + '.png') });
  }
  await p.emulateMedia({ media: 'print' });
  await p.pdf({ path: out, width: '11in', height: '8.5in', printBackground: true, preferCSSPageSize: true });
  await b.close();
  console.log('wrote', out);
})();
