// Shared helpers for playing Gin, including stacked decks, so tests know every card.
// Changes to this file need the user's approval (see .claude/hooks).
const { expect, button, gameCode, joinWith } = require('./players');

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_NAMES = { A: 'ace', J: 'jack', Q: 'queen', K: 'king' };
const SUITS = { '♠': 'spades', '♥': 'hearts', '♣': 'clubs', '♦': 'diamonds' };
const number = (card) => Object.keys(SUITS).indexOf(card.at(-1)) * 13 + RANKS.indexOf(card.slice(0, -1));
/** "5♦" → "5 of diamonds" */
const name = (card) => `${RANK_NAMES[card.slice(0, -1)] ?? card.slice(0, -1)} of ${SUITS[card.at(-1)]}`;

// One card short of gin (K♦ for the 5♦), and a hand with no melds worth 59.
const NEARLY_GIN = '2♠ 3♠ 4♠ 7♥ 8♥ 9♥ K♠ K♥ K♣ 5♦';
const JUNK = 'A♥ 2♥ 4♥ 3♦ 8♦ J♦ 5♣ 7♣ 9♠ Q♠';

/** A deck that deals these cards. Whoever didn't deal goes first: the guest, in the first hand. */
function deck({ first, second, up, stock = '' }) {
  const [a, b] = [first.split(' '), second.split(' ')];
  const dealt = [...a.flatMap((card, i) => [card, b[i]]), up, ...stock.split(' ').filter(Boolean)].map(number);
  return [...dealt, ...Array.from({ length: 52 }, (_, k) => k).filter((k) => !dealt.includes(k))];
}

/** The random numbers that make the app's own shuffle produce this deck. */
function luckFor(wanted) {
  const cards = Array.from({ length: 52 }, (_, k) => k);
  const luck = [];
  for (let k = 51; k > 0; k--) {
    const pick = cards.indexOf(wanted[k]);
    luck.push(pick);
    [cards[k], cards[pick]] = [cards[pick], cards[k]];
  }
  return luck;
}

/** Make this player's next shuffles come out as these decks. Call before the app opens. */
const stack = (page, ...decks) => page.addInitScript((luck) => {
  const real = crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues = (numbers) => {
    if (!(numbers instanceof Uint32Array) || !luck.length) return real(numbers);
    numbers[0] = luck.shift();
    return numbers;
  };
}, decks.flatMap(luckFor));

const status = (page, text) => expect(page.getByText(text)).toBeVisible();

async function startWithFriend(newPlayer, { decks, target = '100' } = {}) {
  const host = await newPlayer('/', (page) => stack(page, ...decks));
  await host.getByRole('radio', { name: target }).check();
  await button(host, 'Start a game').click();
  const code = await gameCode(host);
  const guest = await newPlayer();
  await joinWith(guest, code);
  for (const page of [host, guest]) await expect(page.getByText('Connected', { exact: true })).toBeVisible();
  return { host, guest, code };
}

const drawFromStock = (page) => button(page, /^Stock, \d+ cards\. Draw one\.$/).click();
const takeFromPile = (page, card) => button(page, `Discard pile, ${name(card)}. Take it.`).click();

/** Tap a card to pick it up, then throw it. The app ignores taps for a moment after a draw. */
async function throwCard(page, card) {
  const pickedUp = button(page, `${name(card)}, picked up`);
  await expect(async () => {
    // On a busy computer the last tap may only show now, and a second one would throw the card.
    if (!await pickedUp.isVisible()) await page.getByRole('button', { name: name(card), exact: true }).click({ timeout: 1000 });
    await expect(pickedUp).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.getByRole('button', { name: 'Discard', exact: true }).click();
}

module.exports = { NEARLY_GIN, JUNK, name, deck, stack, status, startWithFriend, drawFromStock, takeFromPile, throwCard };
