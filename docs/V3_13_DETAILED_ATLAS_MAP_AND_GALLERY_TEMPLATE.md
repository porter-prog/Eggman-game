# V3.13 — Detailed Atlas Map + Gallery Template

User requested a real lower map layer rather than abstract circles/triangles, and a reusable file preserving the screenshot gallery design.

## Map work

- Rebuilt the base `MapBackdrop` as a detailed atlas layer with irregular coastlines, continental shelves, islands, shoals, ocean texture, biomes, rivers, mountain contours, roads/rail traces, city blocks, industrial areas, Green Hill checker terrain, Chemical Plant pipework, Lava Reef markings, Space Colony/ARK exclusion details, and faint cartographic region labels.
- Separated base-map inspection from tactical overlays in screenshot tooling. `npm run screenshots` now captures `02b-map-base-only.png`, hiding routes/nodes/HUD so the lower layer can be judged directly.
- Reduced tactical route/overlay dominance so the atlas remains visible in normal gameplay.
- Removed dependency on emoji map icons from the sector layer in the previous pass; the map remains based on SVG glyphs and SVG geography.

## Gallery design file

- Added `docs/SCREENSHOT_GALLERY_DESIGN_TEMPLATE.html` as a standalone reusable HTML/CSS template for future screenshot galleries.

## Visual loop

Worked in repeated edit → screenshot → inspect cycles. The final gallery contains both the normal map screenshot and base-only atlas screenshot.

## Validation

Ran:

- `npx tsc --noEmit`
- `npm run validate:content`
- `npm run sim:balance`
- `npm run screenshots`
- `npm run build`

Standalone release files updated:

- `release/eggman-empire-v3.html`
- `release/eggman-empire-v3.13.html`
