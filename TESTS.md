# Seamrippers Beta: test report, build 12

Tested on December 28, 2026, against build 11. The same tests were run on both builds, in Chromium on a computer with no graphics card. Nothing here was run on Windows, on a real graphics card, on a real phone or with a real controller.

## Score

| Part | What it checks | Build 11 | Build 12 |
| --- | --- | --- | --- |
| Levels | 33 levels, 25 slopes and streets and 34 competition venues load and play, with no errors, missing files or downloads from other sites | 62 of 62 | 62 of 62 |
| Leaks | Memory after 18 level loads in each game, after opening each menu 36 times, and after changing quality 20 times | Page crashed after 13 checks, 8 of them failed | 40 of 40 |
| Modes | Every way to play, 120 restarts, 40 pauses, 20 minutes of skating | 27 of 27 | 27 of 27 |
| Crashes and loops | Damaged saves, losing the graphics chip, odd window sizes, drawing while idle, sound while paused | 19 of 21 | 21 of 21 |
| Seamrippers 1B | All 326 animals load, memory stays level | 10 of 10 | 10 of 10 |
| Plush Bedlam '99 | Every arena and match type, 21 matches in a row | 36 of 38 (one was a mistake in the test) | 38 of 38 |
| 1B and Bedlam menus | Both games' new menus clicked through on desktop, upright phone and sideways phone; keyboard, picture picker, a match started and quit | not run: new menus | 14 of 14 |
| Menus | Every button in every game clicked on desktop and phone, keyboard, contrast, corners, stamp | not run: new menus | 26 of 26 |

Build 12 passes all 238 checks. The last two rows were finished later the same day, when Seamrippers 1B and Plush Bedlam got their new menus.

## What was fixed

1. **Memory leak on every level.** Each level left about 8 MB behind. After about 165 level changes the page crashed. A name clash in the change made to three.js for quicker loading stopped it from tidying up after itself.
2. **Frame pictures.** The game kept up to six full sets of screen-sized pictures. It now keeps two and drops any it has stopped using.
3. **Surface pictures were never cleared out.** The clean-up was written but nothing called it. It now runs on every level, with limits by size.
4. **Changing the effects quality** kept the old pictures for good.
5. **Snow and street games** left skies, skylines and snow dots behind.
6. **Two loads at once.** Choosing another slope quickly while one was loading could load both.
7. **Damaged saves.** A save with the wrong kind of data in it stopped the game from ever starting. It now repairs the bad parts and keeps the rest.
8. **8K on a full page** could ask a small graphics chip for over a gigabyte. Now only strong cards get it.
9. **Sound while paused.** The sound controls were still being changed three times a second.
10. **Plush Bedlam '99** left about 10 pictures behind per match (car paint and lamp shadows).
11. **Save code box.** Leaving Options at the wrong moment after Copy save code caused an error.
12. **Plush Bedlam's title** cut off the top of its own logo on wide screens.

## What it needs

These are estimates. Graphics memory and processor time were measured. Speed on real graphics cards was not.

| | Smallest | Comfortable | Everything on |
| --- | --- | --- | --- |
| Settings | Potato, a third of the page | Medium, 1080p, full page | High, 4K, full page |
| Graphics | Built-in graphics from about 2015 (Intel HD 520) | Intel Iris Xe or GeForce GTX 1050 | GeForce RTX 2060 or Radeon RX 6600 |
| Graphics memory the game uses | 80 to 220 MB | 450 to 650 MB | 1.6 to 1.9 GB |
| Processor | Any two-core from about 2015 | Four-core from about 2018 | Four-core from about 2018 |
| Computer memory | 4 GB | 8 GB | 16 GB |

- **Browser:** one with WebGL 2. Chrome, Edge or Firefox from the last few years, or Safari 15 and later.
- **Processor time:** 3 to 8 thousandths of a second per frame on the test computer. 60 frames a second leaves 16.7.
- **Heaviest game:** Loose Wheels, at up to 440 MB of scripts and data. The others stay under about 200 MB.
