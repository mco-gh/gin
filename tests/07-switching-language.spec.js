const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { NEARLY_GIN, JUNK, deck, stack, status } = require('./helpers');

test('the language changes during a game and is remembered', async ({ page }) => {
  await stack(page, deck({ first: JUNK, second: NEARLY_GIN, up: 'Q♦', stock: '10♣' }));
  await page.goto('/');
  await button(page, 'Play the computer').click();
  await status(page, /Draw from the stock/);
  await expect(page.getByLabel('5 of diamonds', { exact: true })).toBeVisible();

  await button(page, 'Settings').click();
  await page.getByLabel('Language').selectOption('Français');
  await button(page, 'Terminé').click();
  await expect(page.getByLabel('5 de carreau', { exact: true })).toBeVisible(); // the same hand

  await page.reload();
  await expect(button(page, 'Lancer une partie')).toBeVisible();
});
