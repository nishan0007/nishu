# Room builder

The 3D room planner on the home page and at `#room-builder`.

- `src/pieces.js`: starting rooms, planning-only pieces (beds, rugs, windows), and how each piece behaves
- `src/models.js`: the 3D model of each piece. A new shop product appears in the builder once it has a model here
- `src/materials.js`: fabrics, timber, stone, wall colours and floors
- `src/scene.js`: the 3D room. `src/main.js`: the page around it. `src/room.css`: styles

Prices, colours, stock and sizes come from the shop itself.

After a change: `npm install`, then `npm run build`. This writes `room.js` and `room.css` in the folder above.
`patch-app.mjs` links the builder into the compiled `app.js` and `index.html`. It has already been run; run it again only if `app.js` is replaced.
