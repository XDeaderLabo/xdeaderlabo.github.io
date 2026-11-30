# XDL: The Last Transmission

**A first-person atmospheric horror game from XDeader Laboratories.**

Station 07 was sealed after its final transmission. The signal never stopped. You are the recovery operator: explore the facility, recover three signal cores, and reach the transmission door before The Listener catches up.

## Files

- `index.html` — redirects to the playable page.
- `play.html` — complete game interface and loader.
- `Game.js` — 3D world, player controls, objectives, audio, and enemy logic.
- `vendor/three.module.js` — optional local Three.js engine for offline play.

## Play on GitHub Pages

Open the folder's GitHub Pages URL. `index.html` forwards to `play.html`, which loads `Game.js` using the exact same capitalization.

## Play a downloaded copy

Extract the folder, open a terminal in it, and run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/`. Do not double-click the HTML file: browsers restrict JavaScript modules opened directly through `file://`.

## Three.js and offline play

`Game.js` first tries to load `vendor/three.module.js`. If that optional local file is absent, it loads Three.js r160 from jsDelivr. For fully offline play, place the official Three.js r160 module at exactly `vendor/three.module.js`. A local web server is still required.

## Controls

| Key | Action |
|---|---|
| W / A / S / D or arrow keys | Move |
| Mouse | Look around |
| Shift | Run |
| F | Toggle flashlight |
| E | Recover a core / use the exit |
| Esc | Pause |

Keyboard and mouse are required; touch controls are not supported in this build. Headphones are recommended. The game uses atmospheric, non-graphic horror.

## Credits

Created by **XDeader Laboratories**. Built with HTML, CSS, JavaScript modules, WebGL, and [Three.js](https://threejs.org/). Three.js is distributed under the MIT License.
