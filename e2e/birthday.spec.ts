import { expect, test, type Page } from '@playwright/test';

const skipIntro = async (page: Page) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Skip intro' }).click();
};

const goTo = (page: Page, id: string) => page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: 'instant' }), id);

test('opens from the invitation without errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));

  await page.goto('/');
  await expect(page).toHaveTitle('A Little Universe for Rajalaxmi');
  await page.getByRole('button', { name: 'Open Your Birthday Surprise' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.hero__canvas canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Blow out the candles' }).click();
  await page.waitForTimeout(1500);
  expect(problems).toEqual([]);
});

test('loads all ten photographs and never scrolls sideways', async ({ page }) => {
  await skipIntro(page);
  const cards = page.locator('.memory img');
  await expect(cards).toHaveCount(10);
  for (let i = 0; i < 10; i += 1) {
    await cards.nth(i).scrollIntoViewIfNeeded();
    await expect.poll(() => cards.nth(i).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(100);
  }
  const width = page.viewportSize()!.width;
  for (const id of ['home', 'birthday', 'memories', 'gallery', 'note', 'surprise']) {
    await goTo(page, id);
    expect(await page.evaluate(() => Math.max(window.innerWidth, document.documentElement.scrollWidth))).toBe(width);
  }
});

test('navigates to sections and marks the active one', async ({ page, isMobile }) => {
  await skipIntro(page);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('link', { name: 'Birthday Note' }).click();
  await expect.poll(() => page.locator('#note').evaluate((el) => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(40);
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('link', { name: 'Birthday Note' })).toHaveAttribute('aria-current', 'location');
});

test('shows whole photographs in the viewer and steps through them', async ({ page, isMobile }) => {
  await skipIntro(page);
  await goTo(page, 'gallery');
  await page.getByRole('button', { name: /^Open photograph 1:/ }).click();
  const viewer = page.getByRole('dialog', { name: 'Photograph viewer' });
  await expect(viewer.getByText('1 of 10')).toBeVisible();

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
  await expect(viewer.getByText('2 of 10')).toBeVisible();
  await viewer.getByRole('button', { name: 'Previous photograph' }).click();
  await expect(viewer.getByText('1 of 10')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(viewer).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^Open photograph 1:/ })).toBeFocused();
});

test('phones get a gallery that swipes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'computers use the grid');
  await skipIntro(page);
  await goTo(page, 'gallery');
  await page.getByRole('button', { name: 'Next photograph' }).click();
  await expect(page.locator('.carousel__controls p')).toHaveText('2 of 10');
});

test('opens the letter', async ({ page }) => {
  await skipIntro(page);
  await goTo(page, 'note');
  await page.getByRole('button', { name: 'Open the letter' }).click();
  await expect(page.getByRole('article', { name: 'Birthday letter' })).toContainText('Dear Rajalaxmi,');
  await page.getByRole('button', { name: 'Put the letter away' }).click();
  await expect(page.getByRole('button', { name: 'Open the letter' })).toBeVisible();
});

test('opens the gift and plays it again', async ({ page }) => {
  await skipIntro(page);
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

test('plays and pauses music only when asked', async ({ page }) => {
  const audio: string[] = [];
  page.on('request', (request) => request.url().includes('/audio/') && audio.push(request.url()));
  await skipIntro(page);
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
  await skipIntro(page);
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
  await skipIntro(page);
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
  await expect(page.getByRole('button', { name: 'Reduce motion: on' })).toBeAttached();
  await goTo(page, 'surprise');
  await page.getByRole('button', { name: 'Open the gift' }).click();
  await expect(page.getByText('May your day be as beautiful as your dreams.')).toBeVisible();
  await context.close();
});
