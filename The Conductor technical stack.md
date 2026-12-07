# The Conductor: technical stack

Dec 4, 2026 · @Lolia

## Stack

The recommendation is a static site built with React Three Fiber and GSAP, with models made in Blender. It needs no database or server for launch. It serves the [product requirements](https://claude.ai/artifact/SFMwH5qrX4tLZ5VkkGZfFZ) for a Port Harcourt bus ride.

| Layer | Choice | Why |
| --- | --- | --- |
| Build tool | Vite with TypeScript | Fast to run, and this single page does not need a server framework |
| Interface | React | Stop cards, notes, captions and the About section |
| 3D | Three.js through [React Three Fiber](https://github.com/pmndrs/react-three-fiber), with drei helpers | Scenes become components; model loading and cameras need less code |
| Scroll and motion | [GSAP](https://cdn.jsdelivr.net/npm/gsap@3.15.0/README.md) with ScrollTrigger and SplitText | Precise timelines and letter animation; GSAP states the toolset is free, including commercial use, under its standard licence |
| State | Zustand | Holds current stop, fare chosen and sound setting |
| Sound | Howler.js | Loading, sprites and positional audio |
| Models and animation | Blender, exported as glTF (.glb) | One file format for bus, interior and rigged conductor |
| 3D lettering | troika-three-text for moving words; extruded meshes for hero slogans | Sharp text in the scene without heavy geometry everywhere |
| Hosting | Vercel | Preview links for every change |

Use the latest stable releases when the project starts, then lock them.

## Architecture

&#91;embedded content: site architecture\]

Scrolling and visitor actions only change the ride state; the scene, page and sound react to it. The asset loader feeds the scene ahead of each stop.

## Assets and performance

Every model goes from Blender to a compressed .glb: clean up, bake lighting into textures, export, then compress with [glTF Transform](https://gltf-transform.dev) (mesh compression and KTX2 textures). The PRD sets bus blue at #49a3e3. Photograph real Port Harcourt buses to match paint, wear and lettering.

These budgets are proposed starting points, to be confirmed in the hand test on a real phone.

| Item | Budget |
| --- | --- |
| First view download | Under 3 MB |
| Full ride download | Under 12 MB |
| Triangles on screen | Under 150,000 |
| Draw calls per frame | Under 100 |
| Texture size | 2048 px for bus and conductor, 1024 px elsewhere |
| Frame rate | At least 30 per second on a mid-range Android phone |
| First view | Within 4 seconds on 4G |

**Low-power mode:** lower the pixel ratio, drop live shadows and effects, and swap pure spectacle shots for short video.

**No 3D:** show a still image for each stop with all the text.

**Accessibility:** stop text and controls are real page elements above the canvas. Notes work by drag, tap or keyboard. Reduced motion replaces camera travel and shake with cuts. Spoken calls get captions.

## Build order

1. **Hand test.** Set up the project, load one rigged hand, drag a note into it and play one reaction on a phone.
2. **Greybox ride.** Six stops, camera path, door cut, ride state and rough sound.
3. **Art production.** Final models, textures and conductor animations.
4. **Sound and type.** Recorded calls, positional audio, moving slogans and route names from Port Harcourt.
5. **Polish and launch.** Compression, low-power and no-3D modes, accessibility, credits, deployment.

The current prototype is a single file with stand-in shapes. Use it as a pacing reference and start the production code fresh. Its Oshodi, Yaba and CMS calls need Port Harcourt replacements.

**Testing:** check each phase on a mid-range Android phone, an iPhone and a laptop. Also check keyboard only, reduced motion and sound off.

## Open decisions

- [ ] Is the conductor modelled by you, commissioned, or adapted from a licensed model?
- [ ] Which Port Harcourt stops does he call, for example Rumuokoro, Mile 3 and Waterlines?
- [ ] Which test phone sets the performance bar?
- [ ] Who records the voice and street sound?
