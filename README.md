# Language of Love

A flower made of thousands of tiny sentences saying "I love you" in 114 languages.
Rotate it, zoom in, tap a sentence to discover its language and collect them all.

## Run it

The JavaScript uses ES modules, so open it through a web server rather than by
double-clicking `index.html`:

```bash
npx serve .
# or
python3 -m http.server 8000
```

It works as-is on GitHub Pages, Netlify, Vercel or any static host.
It needs an internet connection for Three.js and the Google Fonts.

## Project structure

```
index.html            page markup
css/
  base.css            colour tokens, reset, canvases, stacking order
  hud.css             counters, buttons, popup, collection panel, world map
  overlays.css        intro text, lock screen, final message
js/
  main.js             entry point: wires everything together
  config.js           settings (lock answers, timings, colours, music volume)
  storage.js          saves collection progress in localStorage
  atlas.js            draws all phrases into one texture
  flower.js           generates petals, stem and leaves as text instances
  flowerMesh.js       builds the GPU mesh and recolours found languages
  shaders.js          vertex and fragment shaders
  scene.js            renderer, camera, flower group
  controls.js         drag, zoom, pinch and pan
  picking.js          finds the sentence under the pointer
  background.js       decorative orbs, stars, phrases and petals
  data/
    languages.js      the 114 phrases
    geo.js            world map dots and where each language is spoken
  ui/
    toast.js          "language found" popup
    collection.js     collection panel and map
    music.js          music button
    finale.js         final message
    lock.js           lock screen
assets/
  music.mp3           background music
```

## Customising

- Lock question and accepted answers: `js/config.js` (`LOCK_ANSWERS`) and `index.html`.
- Lock error messages and success messages: `js/ui/lock.js`.
- Final message: the `#fin` block in `index.html`.
- Languages and phrases: `js/data/languages.js` (add locations in `js/data/geo.js`).
- Music: replace `assets/music.mp3` and adjust `MUSIC_VOLUME` in `js/config.js`.
