# Quest Demo

Simple single-page demo showing:

- Loading overlay that fades out on `window.load` and starts the quest
- Fixed HUD (top-right) showing window width × height and device label
- Responsive layout switching between 1 and 2 columns on resize
- Top scroll progress bar that fills as you scroll
- Sections initially locked and unlocking with fade/slide when scrolled into view
- Boss banner shown when scroll reaches 70%
- Scroll is throttled via `requestAnimationFrame`; resize is debounced

How to run

Open [index.html](index.html) in a browser (double-click or use a local server).
