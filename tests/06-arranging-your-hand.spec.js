const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { NEARLY_GIN, JUNK, deck, stack, status } = require('./helpers');

/** The hand from left to right, as "8 of hearts, ...". */
const handOrder = (page) => page.getByLabel(/Arrow keys move it\.$/).evaluateAll((cards) => cards
  .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
  .map((card) => card.getAttribute('aria-label').replace('. Arrow keys move it.', '')));

test('a hand can be put in any order by keyboard or by dragging', async ({ page }) => {
  await stack(page, deck({ first: JUNK, second: NEARLY_GIN, up: 'Q♦', stock: '10♣' }));
  await page.goto('/');
  await button(page, 'Play the computer').click();
  await page.getByRole('radio', { name: 'Manual' }).check();
  await status(page, /Draw from the stock/); // the computer has finished moving
  const card = (name) => page.getByLabel(`${name}. Arrow keys move it.`);
  await expect(card('5 of diamonds')).toBeVisible();

  const before = await handOrder(page);
  expect(before).toHaveLength(10);
  await card(before[0]).focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => handOrder(page)).toEqual([before[1], before[0], ...before.slice(2)]);

  // Drag the first card past the last one.
  const from = await card(before[1]).boundingBox();
  const to = await card(before[9]).boundingBox();
  await page.mouse.move(from.x + 20, from.y + 60);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width, to.y + 60, { steps: 10 });
  await page.mouse.up();
  await expect.poll(() => handOrder(page)).toEqual([before[0], ...before.slice(2), before[1]]);

  await page.getByRole('radio', { name: 'Auto' }).check(); // back into melds
  await expect(page.getByLabel('5 of diamonds', { exact: true })).toBeVisible();
});
