# Event flow V5 · pilot with two costumes

The approved cinematic reveal is integrated into the main event app. The active random pool is Santa (0) and Elf (1), each using a separate full-body PNG with its own face region and boot anchor. Six legacy characters remain available for archived results; they cannot win new pilot rolls. With no-repeat enabled, every pair uses both active costumes. This pilot is for workflow and face-compositing review before expanding all eight assets.

## Operation
1. Esc → Chuẩn bị: add names or CSV, load/crop/save faces, optionally save a personal greeting (220 characters). Demo identities are fictional AI portraits.
2. Esc → choose a person (idle only) → Enter. A person without a saved result gets one random draw; a completed person gets the full roll/reveal presentation with the saved result. During roll/reveal, changing people or duplicate Enter cannot create another result.
3. The original Hoàng Nam sample video runs at 60fps for 3.6 seconds (1.05× playback), then transitions directly into the personalized reveal. The result includes person ID, name, face snapshot, character, greeting snapshot, timestamp and artVersion=5.
4. Keep the scene for photos. Esc → save 1920×1080 PNG; N → next unplayed prepared person. Replay does not add a result. An explicit reroll asks confirmation and adds a new result; the latest result per person is used in the group image.
5. Gallery stores all rounds and can present any saved round with its original face/name/greeting. Group view includes the latest body per person and exports 3840×2160 PNG.
6. Export backup before changing devices. IndexedDB and the V1 JSON backup format are preserved; optional greetings default safely for older backups.

## Scope and rendering
The bodies are still poses with cinematic layered motion; no skeletal body animation. Face insertion uses a locally feathered oval, manually aligned before the event. Individual photos must be reviewed for forehead/chin framing, lighting and likeness; no neural face swap or live paid API is used. Face and sole anchors are independent. Images are composited at their native aspect ratio on the hero stage, editor and group, rather than being cut from a multi-character atlas.

Santa reuses `santa-hoang-nam-v4.png` from the approved review. `elf-template-v5.png` was created with the built-in image generator: one photorealistic adult elf in emerald velvet and gold embroidery, green/red hat, gift in one hand, other hand greeting, blank front-facing oval face, full boots and accessories, transparent background, no text or scenery. The raw RGBA output is included without image edits by scripts. Asset metadata is in `costumeArt` in app.js. `render-pilot.cjs` renders the shared two-costume 720p60 H.264 video offline.

## Validation
- Node regression checks: monotonic controller, stalled RAF deadline, error recovery, 68-card placement/timing, pilot-only random pool over 26 draws, old backups, common reel geometry and boot-aligned hero/group geometry.
- Browser: two different sample faces, Elf and Santa outcomes, custom greeting save → reveal, N next person, explicit reroll dialog, saved-result replay, personal PNG, 4K group PNG and backup with historical results retained. No app JavaScript errors in the checked flow.
- Downloaded personal/group images measured 1920×1080 and 3840×2160. Backup verified with 7 people and 18 retained sample results; the latest face/name/character/greeting snapshot was correct. Test-only local data is not included in the public repo.

## V5.1 — restore approved roll

- Main app reuses the exact `roll-fast.mp4` from motion-review.html at playbackRate 1.05, for 3.6 seconds, followed directly by the personalized reveal. No Canvas braking handoff on the video path. The video is a decorative mystery montage; the active outcome pool remains Santa/Elf.
- Selecting a person only opens idle. Enter, the host replay button and gallery replay use the same full roll/reveal path. Saved-result replay preserves ID, face, character, wish, timestamp, result count and used-character cycle. Only confirmed “Quay kết quả mới” adds a draw.
- Face composition finishes before video playback and the presentation clock. If video needs loading, wait up to 8 seconds; failed/unsupported playback uses the existing full Canvas roll rather than skipping to reveal. Reduced-motion preference uses the gentle Canvas path.
- Existing IndexedDB and backups are retained.

V5.1 validation: real-browser replay of Hoàng Nam kept 18 archived results; Enter again from reveal restarted the video; new Quang Huy draw with duplicate Enter added exactly one result (19 total), with no app console errors. Automated orchestration tests cover unchanged result snapshots/cycles, gallery replay, explicit reroll, duplicate-trigger locking and media fallback.
