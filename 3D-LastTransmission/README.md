# XDL: The Last Transmission

**A first-person atmospheric horror experience from XDeader Laboratories.**

> Station 07 was sealed after its final transmission. The signal never stopped.

You are the recovery operator. Search the abandoned facility for three signal cores, restore the transmitter, and find the exit before The Listener finds you.

## Play

### Play on the web

Open the game's GitHub Pages URL in a modern desktop browser. The game loads Three.js automatically from jsDelivr when the page starts.

### Play a downloaded copy

1. Download and extract this folder.
2. Open a terminal in the extracted folder.
3. Start a local web server:

   ```bash
   python -m http.server 8000
   ```

4. Visit `http://localhost:8000` in your browser.

The page loads the complete game from `game.js`. The game first checks for an optional local Three.js file at `vendor/three.module.js`. If that file is not present, it automatically loads Three.js r160 from jsDelivr. This means you do not need to install Three.js just to play.

**Offline option:** If you want to play without an internet connection, create a `vendor` folder and save the [Three.js r160 module](https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js) inside it as `three.module.js`. The final path should be `vendor/three.module.js`. The game checks that file first and won't contact the CDN when it is available.

## Controls

| Input | Action |
|---|---|
| W, A, S, D / Arrow keys | Move |
| Mouse | Look around |
| Shift | Run |
| F | Toggle flashlight |
| E | Interact / recover a signal core / use the exit |
| Esc | Pause |

A keyboard and mouse are required in this build. Touch controls are not supported.

## Objective

Explore Station 07 and recover all three signal cores. Once all three are collected, The Listener becomes active. It moves when it is outside your field of view. Return to the transmission door and escape.

## Technical notes

- Built with HTML, CSS, a standalone `game.js` module, WebGL, and Three.js r160.
- No installation or build step is required.
- For local play, use a local web server rather than opening `index.html` directly; browsers restrict JavaScript modules opened through `file://`.
- Headphones are recommended.
- Atmospheric, non-graphic horror.

## Credits

Created by **XDeader Laboratories**.

Three.js is an open-source 3D library. It is distributed under the MIT License; see the [Three.js project](https://github.com/mrdoob/three.js) for its license and source.
