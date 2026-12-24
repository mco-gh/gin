const { test, expect, button, gameCode } = require('./players');
const { NEARLY_GIN, JUNK, deck, name, status, startWithFriend, drawFromStock, takeFromPile, throwCard } = require('./helpers');

test('two friends take turns, and each sees what the other did but not their cards', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, {
    decks: [deck({ first: JUNK, second: NEARLY_GIN, up: 'Q♦', stock: '10♣' })],
  });
  await status(guest, 'Draw from the stock, or take the Q♦.'); // the host dealt, so the guest starts
  await status(host, 'Their turn…');
  await expect(guest.getByLabel(name('A♥'), { exact: true })).toBeVisible();
  await expect(host.getByLabel(name('A♥'), { exact: true })).toHaveCount(0);

  await drawFromStock(guest);
  await status(host, 'They drew from the stock.');
  await throwCard(guest, '10♣');
  await status(host, 'They threw the 10♣. Draw from the stock, or take the 10♣.');

  await takeFromPile(host, '10♣');
  await status(guest, 'They took the 10♣ from the pile.');
  await throwCard(host, '5♦');
  await status(guest, 'They took the 10♣ from the pile and threw the 5♦.');
});

test('a friend can join with the copied link, but a third person can\'t', async ({ newPlayer }) => {
  const host = await newPlayer();
  await button(host, 'Start a game').click();
  await gameCode(host);
  await button(host, 'Copy link').click();
  await expect(host.getByText('Copied').first()).toBeVisible();
  const link = new URL(await host.evaluate(() => navigator.clipboard.readText()));
  const guest = await newPlayer(link.pathname + link.hash);
  await expect(guest.getByText('Connected', { exact: true })).toBeVisible();
  const stranger = await newPlayer(link.pathname + link.hash);
  await expect(stranger.getByText('That game already has two players.')).toBeVisible();
});
