const puppeteer = require('puppeteer');

(async () => {
  const url = process.argv[2] || 'http://localhost:5175/';
  const browser = await puppeteer.launch({ args: ['--no-sandbox','--disable-setuid-sandbox'] });
  const page = await browser.newPage();

  page.on('console', msg => {
    const args = msg.args();
    Promise.all(args.map(a => a.jsonValue().catch(() => a.toString()))).then(vals => {
      console.log('[PAGE LOG]', msg.type(), ...vals);
    }).catch(() => {});
  });

  page.on('pageerror', err => console.log('[PAGE ERROR]', err && err.stack ? err.stack : err.toString()));

  page.on('requestfailed', req => console.log('[REQUEST FAILED]', req.url(), req.failure().errorText));

  try {
    const resp = await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
    console.log('[NAV]', resp && resp.status(), resp && resp.url());
  } catch (e) {
    console.log('[NAV ERROR]', e && e.message ? e.message : e);
  }

  // wait a bit to capture console
  await page.waitForTimeout(3000);
  await browser.close();
})();
