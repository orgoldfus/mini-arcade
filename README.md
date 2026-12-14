# Mini Arcade

A shelf of small, ad-free browser games. No install, account, framework, or server-side code.

## Play locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. To test on a phone on your trusted local network, use your Mac's LAN address rather than localhost.

### Splat Valley

Drag down and left in the canyon, then release. The little dotted line previews only the start of the shot. You can also open **Precise aim**, or focus the game and use arrow keys plus Space. Close hits take one paint point; misses can carve the terrain. Three hits win. A rematch makes a fresh canyon.

## Add another game

Put a self-contained page under `games/<slug>/index.html` and add a ticket to the top-level launcher. Keep links and assets relative so the same files work under a GitHub Pages project path.

## Tests

```sh
node --test
```
