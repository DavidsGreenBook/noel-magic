# V6 — lobby-first birthday flow

## Experience
- Default entry is the Grand Magic Hall lobby. No portraits in lobby or the individual waiting stage. Each 26-slot page splits into two equal wings; missing entries are disabled reserved slots, never invented people. Longer rosters paginate.
- Selecting a prepared person runs a 1.05s gold-portal transition (160ms for reduced motion). Selection/navigation/duplicate Enter are locked during transition. Missing-face selection opens preparation.
- Enter always uses the unchanged mandatory `roll-fast.mp4`. Personal compositing occurs only in reveal. Preserve saved-result replay, explicit reroll confirmation, wishes, exports, IndexedDB and V1 backups.
- N or L returns to lobby after reveal. The completed name plaque has a costume emblem and progress. Esc exposes BTC controls on lobby/stage/group. G opens the group.

## Group stage
26 slots use three rows of 9–8–9. Full-body native geometry and sole anchors stay inside each slot; rows do not cover costumes. Snow caps, metallic gold fascia, contact shadows and name labels ground the lineup. Missing results appear as warm stars; real named participants keep their names and unassigned positions stay unnamed. Latest archived results remain available. Stage includes row entrance, gold firework fans and the existing confetti celebration. Export remains 3840×2160.

## Resources
`lobby-hall-v6.png` is a new built-in image-generation background: crimson Christmas ballroom, central golden magic portal, snow steps, empty dark wings for HTML-rendered names, no people or text. Generated raw PNG preserved. All name plaques, typography, states, lights and transitions are code; generated concept-board screenshots are not used as interface images. Existing Santa/Elf and roll assets are unchanged.

## Validation
Node regression checks pass for full roll/reveal and replay, media failure without extra draw, duplicate locks, legacy backups, lobby reserved slots, overflow, 9–8–9 layout, whole-costume/sole bounds and script bundle coherence. Browser checked default lobby with existing data, selecting Hoàng Nam, no-portrait waiting stage, shared roll, saved reveal, N back, group and no app errors. Separate nonpersistent 26-person fictional fixture checked 13 names each side and full 26-character lineup; downloaded export measured 3840×2160. Fixture files are not published and existing event data was not overwritten.
