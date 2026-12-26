import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { letter } from '../client/src/data/letter';

const galleryCount: number = JSON.parse(readFileSync(new URL('../client/src/data/gallery-photos.generated.json', import.meta.url), 'utf8')).length;

const openSite = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Your Birthday Surprise' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
};

const goTo = (page: Page, id: string) => page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: 'instant' }), id);

test('opens from the invitation without errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

  await page.goto('/');
  await expect(page).toHaveTitle('A Little Universe for Rajalaxmi');
  await expect(page.getByRole('button', { name: /skip intro/i })).toHaveCount(0);
  await page.getByRole('button', { name: 'Open Your Birthday Surprise' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.hero__canvas canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Blow out the candles' }).click();
  await page.waitForTimeout(1500);
  expect(problems).toEqual([]);
});

test('loads all ten memories and never scrolls sideways', async ({ page }) => {
  await openSite(page);
  const cards = page.locator('.memory img');
  await expect(cards).toHaveCount(10);
  for (let i = 0; i < 10; i += 1) {
    await cards.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(() => cards.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(100);
  }
  const width = page.viewportSize()!.width;
  for (const id of ['home', 'birthday', 'memories', 'gallery', 'note', 'games', 'surprise']) {
    await goTo(page, id);
    expect(await page.evaluate(() => Math.max(window.innerWidth, document.documentElement.scrollWidth))).toBe(width);
  }
});

test('navigates to sections and marks the active one', async ({ page, isMobile }) => {
  await openSite(page);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Birthday Note' }).click();
  await expect.poll(() => page.locator('#note').evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(40);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('link', { name: 'Birthday Note' })).toHaveAttribute('aria-current', 'location');
});

test('shows whole photographs in the viewer and steps through them', async ({ page, isMobile }) => {
  await openSite(page);
  await goTo(page, 'gallery');
  await page.getByRole('button', { name: /^Open photograph 1:/ }).click();
  const viewer = page.getByRole('dialog', { name: 'Photograph viewer' });
  await expect(viewer.getByText(`1 of ${galleryCount}`)).toBeVisible();

  const image = viewer.locator('img');
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(100);
  await page.waitForTimeout(700);
  const ratio = await image.evaluate((img: HTMLImageElement) => {
    const box = img.getBoundingClientRect();
    return { shown: box.width / box.height, real: img.naturalWidth / img.naturalHeight, inside: box.right <= innerWidth + 1 && box.bottom <= innerHeight };
  });
  expect(ratio.shown).toBeCloseTo(ratio.real, 1);
  expect(ratio.inside).toBe(true);

  if (isMobile) {
    const box = (await image.boundingBox())!;
    const y = box.y + box.height / 2;
    const touch = await page.context().newCDPSession(page);
    const send = (type: string, x?: number) =>
      touch.send('Input.dispatchTouchEvent', { type: type as 'touchStart', touchPoints: x === undefined ? [] : [{ x, y }] });
    await send('touchStart', 320);
    for (let x = 300; x >= 100; x -= 40) await send('touchMove', x);
    await send('touchEnd');
  } else {
    await page.keyboard.press('ArrowRight');
  }
  await expect(viewer.getByText(`2 of ${galleryCount}`)).toBeVisible();
  await viewer.getByRole('button', { name: 'Previous photograph' }).click();
  await expect(viewer.getByText(`1 of ${galleryCount}`)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Open photograph 1:/ })).toBeFocused();
});

test('phones get a gallery that swipes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'computers use the grid');
  await openSite(page);
  await goTo(page, 'gallery');
  await page.getByRole('button', { name: 'Next photograph' }).click();
  await expect(page.locator('.carousel__controls p')).toHaveText(`2 of ${galleryCount}`);
});

test('opens the letter', async ({ page }) => {
  await openSite(page);
  await goTo(page, 'note');
  await page.getByRole('button', { name: 'Open the letter' }).click();
  await expect(page.getByRole('article', { name: 'Birthday letter' })).toContainText(letter.greeting);
  await page.getByRole('button', { name: 'Put the letter away' }).click();
  await expect(page.getByRole('button', { name: 'Open the letter' })).toBeVisible();
});

test('opens the gift and plays it again', async ({ page }) => {
  await openSite(page);
  await goTo(page, 'surprise');
  await page.waitForTimeout(1500);
  const wish = page.getByText('May your day be as beautiful as your dreams.');
  await expect(wish).toHaveCount(0);
  await page.getByRole('button', { name: 'Open the gift' }).click();
  await expect(wish).toBeVisible();
  await page.getByRole('button', { name: 'Replay the surprise' }).click();
  await expect(wish).toHaveCount(0);
  await expect(wish).toBeVisible();
});

test('opens all four games from the Games menu item', async ({ page, isMobile }) => {
  await openSite(page);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Games' }).click();
  await expect.poll(() => page.locator('#games').evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(40);
  await expect(page.locator('.game-card')).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    await page.locator('.game-card').nth(i).click();
    await expect(page.locator('.arena')).toBeVisible();
    expect(await page.locator('.game-dialog').evaluate((el) => el.scrollWidth <= innerWidth && el.scrollHeight <= innerHeight)).toBe(true);
    if (i % 2) await page.keyboard.press('Escape');
    else await page.getByRole('button', { name: 'Close game' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('plays a full round of Catch the Cake', async ({ page }) => {
  await openSite(page);
  await goTo(page, 'games');
  await page.getByRole('button', { name: /Catch the Cake/ }).click();
  await page.getByRole('button', { name: 'Start catching' }).click();
  const plate = page.locator('.catch__plate');
  const before = (await plate.boundingBox())!.x;
  await page.keyboard.down('ArrowLeft');
  await expect.poll(async () => (await plate.boundingBox())!.x).toBeLessThan(before - 20);
  await page.keyboard.up('ArrowLeft');
  await expect(page.getByRole('button', { name: 'Play again' })).toBeVisible({ timeout: 75_000 });
  await expect(page.locator('.game-result__headline')).toHaveText(/-?\d+ points/);
});

test('blows out the trick candles by tapping', async ({ page, isMobile }) => {
  await openSite(page);
  await goTo(page, 'games');
  await page.getByRole('button', { name: /Candles With Trust Issues/ }).click();
  const candles = page.locator('.candles__candle');
  // One candle alone always comes back.
  if (isMobile) await candles.first().tap();
  else await candles.first().click();
  await expect(candles.first()).toHaveAttribute('aria-label', 'Candle 1, out');
  await expect(candles.first()).toHaveAttribute('aria-label', 'Candle 1, lit');
  const again = page.getByRole('button', { name: 'Play again' });
  for (let round = 0; round < 30 && !(await again.isVisible()); round += 1) {
    for (let key = 1; key <= 7; key += 1) await page.keyboard.press(String(key));
  }
  await expect(again).toBeVisible();
});

test('blasts every balloon and gets the birthday message', async ({ page, isMobile }) => {
  await openSite(page);
  await goTo(page, 'games');
  await page.getByRole('button', { name: /Pop Pop Hooray/ }).click();
  await page.getByRole('button', { name: 'Start blasting' }).click();
  const boss = page.locator('.pop__boss');
  // Real presses at the place where a balloon is right now.
  while (!(await boss.isVisible())) {
    const spot = await page.evaluate(() => {
      const arena = document.querySelector('.arena')!.getBoundingClientRect();
      for (const balloon of document.querySelectorAll('.pop__balloon')) {
        const box = balloon.getBoundingClientRect();
        const y = box.top + box.height * 0.35;
        if (y > arena.top + 10 && y < arena.bottom - 10) return { x: box.left + box.width / 2, y };
      }
      return null;
    });
    if (spot) await (isMobile ? page.touchscreen.tap(spot.x, spot.y) : page.mouse.click(spot.x, spot.y));
    else await page.waitForTimeout(50);
  }
  await page.waitForTimeout(1200);
  for (let hit = 0; hit < 6; hit += 1) {
    const box = (await boss.boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height * 0.35];
    await (isMobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
  }
  await expect(page.locator('.game-result__headline')).toHaveText('Happy Birthday, Rajalaxmi!');
  expect(await page.locator('.arena').evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});

test('plays and pauses music only when asked', async ({ page }) => {
  const audio: string[] = [];
  page.on('request', (request) => request.url().includes('/audio/') && audio.push(request.url()));
  await openSite(page);
  await page.waitForTimeout(500);
  expect(audio).toEqual([]);
  await page.getByRole('button', { name: 'Play music' }).click();
  await expect(page.locator('.music')).toHaveAttribute('data-playback', 'playing');
  await page.getByRole('button', { name: 'Volume', exact: true }).click();
  await page.getByRole('slider', { name: 'Music volume' }).fill('20');
  await page.getByRole('button', { name: 'Pause music' }).click();
  await expect(page.locator('.music')).toHaveAttribute('data-playback', 'paused');
});

test('explains when the music file cannot be loaded', async ({ page }) => {
  await page.route('**/audio/**', (route) => route.abort());
  await openSite(page);
  await page.getByRole('button', { name: 'Play music' }).click();
  await expect(page.locator('.music__status')).toHaveText('No music added');
});

test('works without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function getContext(this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (original as (...args: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await openSite(page);
  await expect(page.getByRole('img', { name: /birthday cake/ })).toBeVisible();
  await goTo(page, 'surprise');
  await page.getByRole('button', { name: 'Open the gift' }).click();
  await expect(page.getByText('May your day be as beautiful as your dreams.')).toBeVisible();
  await expect(page.locator('.hero__canvas, .surprise__canvas, .background__canvas')).toHaveCount(0);
});

test('respects reduced motion', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Your Birthday Surprise' }).click();
  await goTo(page, 'surprise');
  await page.getByRole('button', { name: 'Open the gift' }).click();
  await expect(page.getByText('May your day be as beautiful as your dreams.')).toBeVisible();
  await context.close();
});
