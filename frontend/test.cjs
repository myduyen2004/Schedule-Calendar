const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    page.on('console', msg => console.log('LOG:', msg.text()));
    page.on('pageerror', err => console.log('ERROR:', err.message));
    
    await page.goto('http://localhost:5173');
    await page.waitForSelector('.auth-input', {timeout: 5000});
    
    // Fill login
    const inputs = await page.$$('.auth-input');
    await inputs[0].type('admin');
    await inputs[1].type('123456');
    
    await page.click('button[type="submit"]');
    
    // Wait for navigation
    await new Promise(r => setTimeout(r, 2000));
    
    const html = await page.evaluate(() => document.body.innerHTML);
    console.log('BODY:', html);
    
    await browser.close();
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
})();
