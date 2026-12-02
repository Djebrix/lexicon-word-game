# LETTER MARKET — Anagram Auction

[![Letter Market](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Djebrix/lexicon-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Djebrix/lexicon-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete browser word game: **letters are for sale, and words pay the bills.**

## The twist

Every letter has a price. Rare letters cost more and score more — so a word is a
business, not just a spelling test. You start with 7 letter tiles and 24 coins, and
the market sells 3 letters at a time, priced by rarity (an E costs 4 coins, a Z costs
22). Build a word from your rack and sell it: a word in the wordbook pays its letter
points, and half again in coins. A cheap word keeps you trading; a long word with a
Q or a Z makes you rich. Sold tiles are replaced with fresh ones, so the rack never
runs dry — the only question is whether you spend your coins on the letters that
make the next word pay.

## How to play

1. You get 7 letter tiles and 24 coins. The round lasts 2 minutes.
2. Click tiles (or type letters) to build a word of 3–8 letters, then sell it.
   A word in the wordbook pays its letter points — and half again in coins.
3. The market sells 3 letters at a time, priced by rarity. Click one to buy it into
   your rack. The market restocks every 20 seconds, or the moment it sells out.
4. Sold words are replaced with fresh tiles. When the clock hits zero, your score
   is final — words sold, best word, longest word and coins left are all reported.

## Controls

- **Mouse:** click rack tiles to build a word, click a market letter to buy it,
  click **Sell word** to sell.
- **Keyboard:** type letters to build, Backspace to take one back, Enter to sell,
  P to pause.

## Play it

No install, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
```

Or run `node main.ts` with `MAKEFUN_OUTPUT_DIR` set to hand the entry in
(`main.ts` copies `game/` and `screenshots/` to the output and writes
`dossier.json`).

## Files

- `game/index.html`, `game/style.css` — the page and its look.
- `game/src/config.js` — the tuning: round length, prices, letter values.
- `game/src/wordlist.js` — the wordbook: every word the game accepts.
- `game/src/letters.js` — the letter bag, the rack and the market.
- `game/src/game.js` — the game itself, as pure state and actions.
- `game/src/render.js` — paints the state into the page.
- `game/src/input.js` — clicks and keys, turned into actions.
- `game/src/shots.js` — the screenshot scenes, played with the real rules.
- `game/src/main.js` — boot and the game loop.
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`).
- `screenshots/` — real renders of the game: title, a round in progress, the end screen.
