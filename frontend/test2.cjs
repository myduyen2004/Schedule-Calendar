const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    page.on('console', msg => console.log('LOG:', msg.text()));
    page.on('pageerror', err => console.log('ERROR:', err.message));
    
    console.log("Registering");
    await page.goto('http://localhost:5173/register');
    await page.waitForSelector('.auth-input', {timeout: 5000});
    const inputs = await page.$$('.auth-input');
    await inputs[0].type('user1234');
    await inputs[1].type('123456');
    await inputs[2].type('123456');
    await page.click('button[type="submit"]');
    await new Promise(r => setTimeout(r, 2000));
    
    console.log("Logging in");
    await page.goto('http://localhost:5173/login');
    await page.waitForSelector('.auth-input', {timeout: 5000});
    const inputsLogin = await page.$$('.auth-input');
    await inputsLogin[0].type('user1234');
    await inputsLogin[1].type('123456');
    await page.click('button[type="submit"]');
    
    await new Promise(r => setTimeout(r, 3000));
    const html = await page.evaluate(() => document.body.innerHTML);
    console.log('BODY AFTER LOGIN:', html);
    
    await browser.close();
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
})();
