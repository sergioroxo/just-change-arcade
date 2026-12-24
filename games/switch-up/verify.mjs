// Local smoke test: serve the project root on port 8788, then run this file with
// the bundled workspace Node runtime.
import { chromium } from '/Users/sergiogalvaoroxo/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const browser = await chromium.launch({
  headless: true,
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--no-sandbox', '--disable-component-update', '--disable-background-networking']
});
const url = 'http://127.0.0.1:8788/prototypes/The%20Switch%20UP!/choose-your-life/index.html';

const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const page = await mobileContext.newPage();
await page.goto(url);
const mobile = await page.evaluate(() => {
  const dialog = document.querySelector('dialog').getBoundingClientRect();
  return { viewport:[innerWidth,innerHeight], overflowX:document.documentElement.scrollWidth>innerWidth, dialog:{left:dialog.left,right:dialog.right,width:dialog.width}, mobileMedia:matchMedia('(max-width: 600px)').matches };
});
if (mobile.viewport[0] !== 390 || mobile.overflowX || mobile.dialog.left < 0 || mobile.dialog.right > 390 || !mobile.mobileMedia) throw new Error(`Mobile layout failed: ${JSON.stringify(mobile)}`);

await page.getByRole('button', { name: 'Continue' }).click();
await page.waitForTimeout(300);
await page.screenshot({ path: '/tmp/switch-mobile-choice.png' });
const card = await page.locator('#choice-card').boundingBox();
const cdp = await mobileContext.newCDPSession(page);
const y = card.y + card.height / 2;
await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{x:card.x + card.width * .8,y}] });
await cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{x:card.x + card.width * .2,y}] });
await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
await page.waitForTimeout(420);
if (await page.locator('#beat-counter').textContent() !== 'BEAT 02 / 06') throw new Error('Touch swipe did not advance the game.');

for (const key of ['ArrowRight','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight']) {
  await page.keyboard.press(key);
  await page.waitForTimeout(380);
}
await page.waitForTimeout(1400);
const convergence = await page.evaluate(() => ({ score:document.querySelector('#compliance-number').textContent, rows:document.querySelectorAll('.ledger-row').length, reveal:!document.querySelector('#reveal-screen').hidden }));
if (convergence.score !== '84%' || convergence.rows !== 6 || !convergence.reveal) throw new Error(`Convergence failed: ${JSON.stringify(convergence)}`);

await page.getByRole('button', { name: 'Play my trailer ▶' }).click();
await page.keyboard.press('Escape');
const refusal = await page.evaluate(() => !document.querySelector('#refusal-screen').hidden && document.activeElement.id === 'annotation');
if (!refusal) throw new Error('Keyboard refusal did not open or focus the annotation.');
await mobileContext.close();

const desktopContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const desktopPage = await desktopContext.newPage();
await desktopPage.goto(url);
const desktop = await desktopPage.evaluate(() => { const d=document.querySelector('dialog').getBoundingClientRect(); return {viewport:[innerWidth,innerHeight],overflowX:document.documentElement.scrollWidth>innerWidth,dialog:{left:d.left,right:d.right}}; });
if (desktop.viewport[0] !== 1440 || desktop.overflowX || desktop.dialog.left < 0 || desktop.dialog.right > 1440) throw new Error(`Desktop layout failed: ${JSON.stringify(desktop)}`);
await desktopPage.getByRole('button', { name: 'Continue' }).click();
await desktopPage.waitForTimeout(300);
await desktopPage.screenshot({ path: '/tmp/switch-desktop-choice.png' });

console.log(JSON.stringify({ mobile, convergence, refusal, desktop }, null, 2));
await browser.close();
