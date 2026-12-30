# JORJ1989F39: Seamrippers Beta, working version

## December 30, 2026: one copy of each game

Seamrippers Beta, Seamrippers 1B and Plush Bedlam ’99 Beta were removed from this repo so there is one copy of each. Their newest builds (build 13, the ones that were here) are now in [JORJ1989F10](https://github.com/JORJ1989F/JORJ1989F10), and the library opens them from there. New work on them goes there too. The notes below describe those builds.

This is where Seamrippers Beta is worked on. It started as a copy of build 11 from JORJ1989F22, with the full history. The released Beta stays in JORJ1989F22, with a copy in JORJ1989F10, until a finished build is put there.

**This is version 0.9 Beta, build 13.** What was tested, what was fixed and what computer it needs: [TESTS.md](TESTS.md).

To play it from the web, open **Settings**, then **Pages**, choose **main** and **/ (root)**, then **Save**.

| Game | Play |
| --- | --- |

Seamrippers Beta is a remaster in progress of Seamrippers, with ten plush games on one title screen. Two have pages of their own and open from there: Seamrippers 1B, and Plush Bedlam '99 Beta, the wrestling game. The originals are unchanged in JORJ1989F07.

## Saved games

The working version keeps its own saved games. It starts from a copy of the real ones and never writes to them (`games/shared/worksave.js`). That only applies at an address with `/JORJ1989F39/` in it, so a build copied to JORJ1989F22 uses the normal saves.

## The menus

Every menu is a sheet of the game's own cloth, hemmed down one side, with a needle and thread that sews its way to whatever you have chosen.

- `games/seamrippers-beta/style.css`: colors, type sizes and spacing are named at the top and used everywhere below. Each game changes only its cloth and a few colors.
- `games/seamrippers-beta/js/needle.js`: the needle and thread. It moves only when the choice changes, and jumps straight there when the device asks for less motion.
- `games/seamrippers-beta/art/places/`: a picture of each of the 92 levels, slopes and events, named by its id. A new place needs one, 320 by 200.
- `games/seamrippers-beta/art/pieces.webp`: the 24 room pieces, in the order of `PIECES` in `js/rooms.js`.

Seamrippers 1B and Plush Bedlam '99 have their own look. 1B keeps everything on one strip of denim down the left (`games/seamrippers-1b/seam1b.css`). Plush Bedlam's menus are fight posters on ring canvas, cut with pinking shears (`games/plush-bedlam-beta/ui.css`). Its match and venue are chosen from pictures (`js/pick.js`), which are in `games/plush-bedlam-beta/art/places/`, one for each venue.

## The riders

Games 1 to 8 have 338 riders: the first crew of 12, and 326 more from house cats to trilobites. Each has its own look, stance, stats, specials, story and two signature moves, and all 326 are open from the start. **All 338 riders** on the rider page opens the toy shelf, where they are sorted into groups and can be searched. Races, competitions and the title screen use them too. The wrestling game keeps its own cast of 192.

- `games/seamrippers-beta/js/cast/words.js`: the animals, what each plush looks like, their names and their stories. One line each.
- `games/seamrippers-beta/js/cast/looks.js`: how each one is cut out and how it rides. One line each.
- `sew.js`, `cloth.js` and `trims.js` beside them turn those lines into fur, patterns, faces, hats and props. `index.js` puts it all together.

To add an animal, add a line to both lists, at the end of its group.

## The half-page view and Potato

All ten games start small and centered: half of the page, or a quarter for Plush Bedlam '99. The picture in the half-page box is drawn with the pixels it had when the box was a third of the page, so the bigger box is just as fast. That covers the title, loading, menus and play. **Options, Size on the page** switches to the full page, and the choice holds for all ten. Resolution starts on 4K and goes up to 8K. In the half-page view 4K means a third of a 4K picture. If a device cannot keep up, the picture is eased down by itself, never below Potato. Effects start on Potato; raise them there. Seamrippers 1B has the same choices as buttons, and the wrestling game has them in its own options. On a phone the menus stay full size so they can be pressed, and only the play shrinks.

What makes it quick (`js/box.js`, `js/lean.js`, `js/render.js`, and the frame loop in `js/game.js`):

- Shaders are kept once built. three.js used to throw them away and build the same ones again on every level and every rider (`vendor/three.module.min.js`, `releaseProgram`).
- The title builds nothing in 3D. Menus are drawn 20 times a second on Potato, and a paused game once a second.
- Potato riders have fewer layers of fur on a simpler body, and only riders cast shadows.
- In the wrestling game the scenery that stands still is drawn as a few big pieces, two lamps do the work of ten, and the wrestlers have simpler bodies (`plush-bedlam-beta/js/batch.js`).
- If the graphics chip gives out, the game comes back on its lightest settings.

## Seamrippers 1B

Skateboarding with 326 animals, each in a park of its own. It starts with Field Expert Bev, the cow, showing every trick in slow motion. Then **Play** hands you the board, **Meet** shows the animal close up, with 148 moves and 8 moods to try (Bev has five moves of her own), and **Cast** finds any of them by name.

- `index.html` is the game. `cast.json`, `props.json` and `moves.json` hold the animals, the parks and the moves, and `r00.json` to `r81.json` hold the bodies, four to a file.
- `seam1b.js` and `seam1b.css` join it to the other games: the sewn hoop it opens through, Change game, the pause menu, controllers and phones.
- It loads nothing from other sites.

Produced by Jack Orville Rose Jr

## The play box, 4K and the F10 menu

Every game page here loads `games/shared/screen.js` first. It starts the game in a box half as wide and half as high as the screen, sets the picture to 4K detail (full screen is 3840 x 2160, the box is its share of that), and lowers the detail by itself if a game runs slow. Phones and tablets fill the screen and keep the game's own detail.

**Big picture** (fills the window) and **Full screen** are buttons under the box, in the top right corner when there is no box, and Alt+Enter works everywhere. A game with its own box tells `screen.js` about it through `window.Box` (`set()` with either `third` or `mode`).

Press F10, or the button under the box, for the options menu (`games/shared/options.js`): more than 200 settings that work in every game. They cover game speed (slow motion to 8x, pause, frame by frame), shaders and filters (2x to 12x upscaling, SuperEagle, 2xSaI, xBR, CRT screens, palettes, art styles; `games/shared/shaders.js`), world mods for 3D games, sound, key and controller remapping, turbo, on-screen readouts, pictures, video recording and presets. Everything starts as the game was made.

Save states are in the same menu: they keep the game's saved progress in slots in your browser, and can be exported to a file and imported again, for one game or for all of them. Loading one restarts the game from that progress.

Adding a game: put `<script src="../shared/screen.js" data-game="folder-name"></script>` straight after `<head>`.
