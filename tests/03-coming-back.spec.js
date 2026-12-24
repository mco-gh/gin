const { test, expect, button, joinWith } = require('./players');
const { NEARLY_GIN, JUNK, deck, name, status, startWithFriend, drawFromStock, throwCard } = require('./helpers');

const decks = [deck({ first: JUNK, second: NEARLY_GIN, up: 'Q♦', stock: '10♣' })];

test('a player who drops out comes back to the same hand', async ({ newPlayer }) => {
  const { host, guest, code } = await startWithFriend(newPlayer, { decks });
  await drawFromStock(guest);
  await throwCard(guest, 'Q♠');

  await guest.goto('about:blank'); // their tab goes away
  await status(host, `Away. They can rejoin with ${code}`);
  await guest.goto('/');
  await joinWith(guest, code);

  await expect(host.getByText('Connected', { exact: true })).toBeVisible();
  await expect(guest.getByLabel(name('10♣'), { exact: true })).toBeVisible(); // the card they drew
  await status(guest, 'Their turn…');
  await drawFromStock(host);
  await status(guest, 'They drew from the stock.');
});

test('when the host leaves, the guest is told and goes back to the start', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { decks });
  await button(host, 'Leave game').click();
  await host.getByRole('dialog', { name: 'Leave this game?' }).getByRole('button', { name: 'Leave' }).click();
  await expect(guest.getByText('Your opponent left the game.')).toBeVisible();
  await expect(button(guest, 'Start a game')).toBeVisible();
});
