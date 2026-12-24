const { test, expect, button } = require('./players');
const { NEARLY_GIN, JUNK, deck, status, startWithFriend, drawFromStock, takeFromPile, throwCard } = require('./helpers');

test('gin ends the hand, points add up, and reaching the target wins the game', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, {
    decks: [
      deck({ first: JUNK, second: NEARLY_GIN, up: 'Q♦', stock: '10♣ K♦' }),
      deck({ first: NEARLY_GIN, second: JUNK, up: 'K♦' }), // the deal alternates
      deck({ first: NEARLY_GIN, second: JUNK, up: 'K♦' }),
    ],
  });
  await drawFromStock(guest);
  await throwCard(guest, '10♣');
  await drawFromStock(host);
  await status(host, 'You have gin! Throw your spare card.');
  await throwCard(host, '5♦');
  await status(host, 'You score 84: 25 for gin plus their deadwood.'); // 59 in the guest's hand
  await status(guest, 'They score 84: 25 for gin plus your deadwood.');

  await button(guest, 'Next hand').click();
  await status(host, 'They’re ready for the next hand.');
  await button(host, 'Next hand').click();
  await takeFromPile(host, 'K♦');
  await throwCard(host, '5♦');
  // 168 points + 100 for the game + 25 for each hand, doubled because the guest won none.
  await status(host, 'Brilliant. Final score 636 to 0.');
  await status(guest, 'Good game. Final score 0 to 636.');

  await button(host, 'Play again').click();
  await button(guest, 'Play again').click();
  await status(host, 'Their turn…');
  await expect(host.getByText('0 pts')).toHaveCount(2);
});
