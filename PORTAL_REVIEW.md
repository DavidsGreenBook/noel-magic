# Portal & costume art review — 8 December 2026

Review URL: https://davidsgreenbook.github.io/noel-magic/portal-review.html

This is an independent pilot, not the final 13-character event flow. The V6 entry page and event data are unchanged. All 26 names in this review are illustrative; outcomes are selected manually for art review rather than randomly assigned.

## Reviewing the pilot

1. Choose any lobby name. The gate charges, its two leaves open, and the camera advances into a warm light transition (about 2.65 seconds).
2. Press Enter on the personal stage to play the existing `roll-fast.mp4`, followed by the selected sample character, greeting, sound cues and confetti/fireworks.
3. Press Esc or use “Duyệt mẫu” for costume, display name, male/female AI portrait, original blank-face artwork, optional local photo and crop controls. L returns to the lobby; R previews the reveal directly.

Lobby changes include a contrasting birthday subtitle, removal of the old demo-preparation footer, moving snow/sparks, orbiting gate particles and breathing light. The portal is built with CSS perspective/door transforms and Canvas particles, not a copied Genshin video or a realtime 3D environment. Reduced-motion preferences simplify the transition.

## Three review characters

| Asset | Product details represented | Face oval x/y/rx/ry | Sole anchor x/y |
| --- | --- | --- | --- |
| `review-rudolph.png` | Red glitter antlers, gold stars, green holly, red band | 514/232/58/74 | 510/1508 |
| `review-gnome.png` | Two red pointed decorations with snowflakes and gold bells; white beard | 500/237/80/105 | 510/1505 |
| `review-gold-gift.png` | Gold band, two green gift boxes, red/gold ribbon and stars | 497/195/58/77 | 492/1510 |

All three are AI-generated 1024×1536 transparent full-body PNGs, guided by the user's purchased-product reference photos. The reference photos themselves are not included in this repository. Shared art direction: photoreal adult standing front view, festive velvet/brocade costume, unobstructed accessories, boots fully visible, neutral empty face oval, transparent background. Clothing is an imaginative full-body interpretation of the purchased accessories, not a claim that those costumes were purchased.

The review uses local Canvas oval compositing with a feathered edge, not identity-preserving AI face replacement. AI demonstration portraits come from the existing `demo-portraits.png`. Real portraits will require crop/alignment review before the event. Optional photos remain only in the current page's memory; there is no upload, storage or event-data write.

Each figure has a separate sole anchor mapped to the shared pedestal position (1355,891) in a 1920×1080 scene. Full-body assets remain within the scene; the enlarged decorative portrait uses a soft edge mask. The preview fits the viewport and letterboxes when necessary.

## Scope following approval

Expand the chosen art direction to the remaining ten accessories and integrate the approved portal into the event app. Implement the agreed 26-person / 13-outcome pool separately: no repeats within a cycle, reset after 13 completed assignments, preserve outcomes on reload. This pilot does not yet implement that pool.

## Validation

Run `node portal-review-build.cjs` after JS/CSS changes, then `node portal-review-checks.cjs` and `node checks.mjs`.

Automated checks cover portal phase bounds/monotonic camera movement, asset existence, face-oval bounds, foot anchoring, unique DOM IDs, isolation from V6 data and cache versions. Browser QA covered lobby selection, gate-to-personal transition, existing video-to-reveal, all three full-body samples, male/female portrait compositing and return to lobby. Projector performance and actual participant photos still need rehearsal on the event laptop.
