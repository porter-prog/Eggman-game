# V3.12 — Strategic Hologrid Map

V3.12 upgrades the campaign map from a flat node board into a more readable strategic command display.

## What changed

- Rebuilt `MapBackdrop` as a full 100×100 SVG hologrid with deeper ocean shading, landmasses, biome overlays, city lights, industrial traces, volcanic/ice/floating-island landmarks, and a stronger Eggman command-map mood.
- Added strategic influence fields around controlled, heroic, and front-line sectors.
- Added threat heat circles, selected-sector scan rings, Death Egg orbital rings, and a small radar sweep overlay.
- Replaced straight supply lines with curved route paths, glow passes, faction colors, and animated flow dashes.
- Replaced emoji-dependent sector icons with custom SVG sector glyphs so the map does not degrade into missing-font rectangles in headless browsers or systems without color emoji fonts.
- Reworked zone nodes into tactical hex-style markers with status codes, owner/faction glow, garrison labels, Emerald tags, threat bars, and selection rings.
- Updated the screenshot gallery after visual inspection to verify the map and the built-infrastructure panel together.

## Validation

Ran:

- `npx tsc --noEmit`
- `npm run validate:content`
- `npm run sim:balance`
- `npm run screenshots`
- `npm run build`

Standalone release files updated:

- `release/eggman-empire-v3.html`
- `release/eggman-empire-v3.12.html`
