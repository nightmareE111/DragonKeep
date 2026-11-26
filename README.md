# DragonKeep

A small pixel-art dragon lives in a cave beneath the mountain. Look after it, leave for a while, and come back to see what time has changed.

**Play:** https://nightmaree111.github.io/DragonKeep/

## Looking after Ember

- **Feed** when hunger gets low.
- **Interact** to lift your dragon's spirits.
- Watch it pass through five stages: Egg, Baby, Young, Adult, and Ancient.
- Growth follows elapsed time, so it continues while the page is closed.
- **Fast Mode** compresses the full growth journey into two minutes for testing.
- **Reset World** starts a fresh save after confirmation.

## Time and saves

The game stores its world in your browser with `localStorage`. Growth is calculated from elapsed time and saved as accumulated progress. Switching Fast Mode first records time at the previous speed, so changing the setting does not rewrite earlier progress.

Hunger and happiness change with ordinary elapsed time; Fast Mode only speeds up growth. Your save stays on this browser and is not synced between devices.

## Run locally

No build step or package installation is needed.

1. Download or clone this repository.
2. Open `index.html` in a browser, or serve the folder with a local static server.
3. The game will create a save automatically.

## Built with

- HTML
- CSS
- Vanilla JavaScript
- Canvas 2D for the original pixel-art scene

## Screenshots

Add a screenshot of the game running here.

---

Made as a small, time-based browser game for the Hack Club Growth Card.
