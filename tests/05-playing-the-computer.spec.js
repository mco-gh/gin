const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { NEARLY_GIN, JUNK, deck, stack, status, drawFromStock, throwCard } = require('./helpers');

test('the computer takes its turns and can be beaten', async ({ page }) => {
  await stack(page, deck({ first: JUNK, second: NEARLY_GIN, up: 'Q♦', stock: '10♣ K♦' }));
  await page.goto('/');
  await page.getByRole('radio', { name: 'Hard' }).check();
  await button(page, 'Play the computer').click();

  await status(page, /They threw the .* Draw from the stock/);
  await drawFromStock(page);
  await throwCard(page, '5♦');
  await status(page, 'Gin! 🎉');
  await status(page, 'They’re ready for the next hand.');
  await button(page, 'Next hand').click();
  await status(page, 'Draw from the stock, or take the'); // my turn first this time

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Hard' })).toBeChecked(); // the level is remembered
});
