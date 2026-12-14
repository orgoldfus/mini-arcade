# Mini Arcade

A shelf of small, ad-free browser games. No install, account, framework, or server-side code.

## Play locally

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. To test on a phone on your trusted local network, use your Mac's LAN address rather than localhost.

### Splat Valley

On a phone, rotate to landscape; the match pauses in portrait. Use the expand icon in the game header to enter or exit browser fullscreen. Drag down and left in the canyon, then release. The dotted line and landing ring show where the shot will go. Wind stays steady for the match, so you can make small corrections. You start with four paint points; the rookie rival starts with two. You can also open **Precise aim**, or focus the game and use arrow keys plus Space. Close hits take one paint point. Land next to a rover’s ledge to knock it downhill and score if the drop is big enough. The blue ring marks your last impact. Three hits win. A rematch picks a new ridgeline and variations in shape. The rival starts with imperfect aim and adjusts after misses.

## Add another game

Put a self-contained page under `games/<slug>/index.html` and add a ticket to the top-level launcher. Keep links and assets relative so the same files work under a GitHub Pages project path.

## Tests

```sh
node --test
```
