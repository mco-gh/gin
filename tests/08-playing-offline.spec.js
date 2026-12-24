const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { status, drawFromStock } = require('./helpers');

test.use({ serviceWorkers: 'allow' });

test('after one visit the computer can be played without a network', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready); // the offline copy is saved
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Play the computer').click();
  await status(page, /Draw from the stock/);
  await drawFromStock(page);
  await expect(page.getByText(/Pick a card to throw|You have gin/)).toBeVisible();
});
