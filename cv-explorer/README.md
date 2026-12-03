# The C60 CV – a CV you can drive across

An interactive Three.js version of Shuvam Banerji Seal's CV, built as a small
game. The world is a buckminsterfullerene molecule at true proportions: 60
carbon atoms, 90 bonds (the 30 double bonds drawn as pairs), 12 pentagonal and
20 hexagonal faces. You drive a nanocar on C60 wheels across it. Every CV
entry is a beacon; drive into one to find it, and read it whenever you like.

Live: <https://shuvam-banerji-seal.github.io/My-CV/>

## Quick start

```bash
cd cv-explorer
npm install
npm run dev          # http://localhost:5173/My-CV/
```

## Build / test / lint

```bash
npm run build        # production build → dist/
npm test             # Vitest suite
npm run lint         # ESLint
```

All three must be green before pushing; GitHub Actions builds and deploys
`cv-explorer/dist` to Pages on every push to `main` that touches this folder.

## How it plays

- **Districts.** The CV is grouped into six districts, each a connected patch of
  faces tinted with a CPK atom colour: Research (nitrogen blue), Papers and
  data (oxygen red), Software (sulfur yellow), Prizes and hackathons (green),
  Education (violet), and Teaching, talks and ventures (orange). Inside a
  district, beacons run in date order outward from its first face.
- **Beacons.** Each carries the district's molecule (an RNA-style helix,
  benzene, a BCC unit cell, methane, water, SF6) above a light beam. Driving
  within reach finds it; the beam goes out and the molecule greys.
- **Compass.** Points at the nearest beacon not yet found, or at one you picked
  with *Guide me* in the codex or a reader. Distances are in picometres: the
  planet has the real radius of a C60 cage (about 355 pm).
- **Lit faces.** Finishing a district makes its faces glow; finishing all of
  them lights the whole molecule.
- **Nothing is locked.** The codex lists every entry and opens any of them, and
  *Text CV* shows the whole CV as an ordinary page. That page is also what
  appears if the browser cannot run WebGL.
- **Progress** is kept in `localStorage`, so a second visit continues.

## Controls

| Input | Action |
|---|---|
| `W` `A` `S` `D` or arrow keys | Drive and steer |
| `Shift` | Boost |
| `E` (or click a beacon or its label) | Read the beacon you are next to |
| `C` | Codex: every entry, by district or by date |
| `T` | The CV as text |
| `G` | Stop guiding; point at the nearest beacon |
| `M` | Sound on or off (off by default) |
| `H` | Controls |
| Drag, scroll | Look around, zoom |
| `Esc` | Close whatever is open |
| Touch | Left pad drives, Boost button on the right |
| `#milestone-id` in the URL | Start next to that beacon with it open |

## Architecture

```
src/
  main.js               the rules: finding, guiding, overlays, the frame loop
  data/cvData.js        the CV itself – the only file that changes with the .tex
  game/c60.js           exact truncated-icosahedron geometry: atoms, bonds, faces
  game/sphere.js        driving on a sphere: advance, turn, bearing, slerp
  game/districts.js     the six districts and their colours and molecules
  game/layout.js        deterministic placement of every beacon on the faces
  game/Progress.js      what has been found, persisted to localStorage
  game/Input.js         keys and touch → throttle, steer, boost
  world/World.js        renderer, lights, environment, picking, projection
  world/Planet.js       tiles, bonds, atoms; bumps and collisions
  world/Beacons.js      every beacon, instanced (about 15 draw calls in all)
  world/Rover.js        the nanocar and its handling
  world/CameraRig.js    title-screen orbit, chase camera, the swoop between
  world/Sky.js          sky relative to the car's own "up"; drifting molecules
  world/Effects.js      bursts when a beacon is found
  world/molecules.js    ball-and-stick models and the buckyball wheel
  ui/                   HUD, reader, codex, text CV, title, touch controls
  audio/Sfx.js          a few synthesised sounds, off until switched on
```

Nothing is fetched at runtime except the self-hosted Atkinson Hyperlegible Next
font, bundled by Vite; every texture is generated in code.

Driving uses a unit position and a unit heading on the sphere, rotated about
their cross product to move and about the position to turn, and
re-orthonormalised every step, so the car can circle the planet indefinitely
without drifting. `tests/geometry.test.js` checks this, along with the C60
structure itself (isolated pentagons, three bonds per atom).

## Keeping it in sync with the CV

`src/data/cvData.js` is derived from the LaTeX sources in the repository root
(`Shuvam_Banerji_Seal_CV_3page.tex` carries the editorial decisions, the full
CV the detail). When a `.tex` file changes, update `cvData.js` and run
`npm test`. The suite checks the data's shape and a set of specific facts. It
also checks that nothing private leaks back in: no link to the IISERKonnect
site or the private legal-RAG repository, and no papers under review.
