const { test, chatAndVideo } = require('./players');
const { startWithFriend } = require('./helpers');

test('players can chat and show each other their camera', async ({ newPlayer }) => {
  const { host, guest } = await startWithFriend(newPlayer, { decks: [] });
  await chatAndVideo(host, guest);
});
