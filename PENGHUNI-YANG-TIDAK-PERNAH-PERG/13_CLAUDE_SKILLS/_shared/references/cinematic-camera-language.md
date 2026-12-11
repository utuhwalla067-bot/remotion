# CINEMATIC CAMERA LANGUAGE (for a hybrid 2D–3D horror film)

## 1. Format (PROPOSED until locked in 00_PROJECT_CONTROL)
Delivery 24 fps; 2.39:1 or 1.85:1 or 16:9 — **ask the user to choose once**, then lock. Working resolution 1920×1080 (or 2048×858 for 2.39) for production tests; final res decided by the user and by render time on the user's hardware.

## 2. Lens vocabulary (35 mm full-frame equivalent in Blender sensor 36 mm)
| Focal | Use | Warning for 2D characters |
|---|---|---|
| 18–24 mm | Wide establishing, corridor depth, unease (distortion at edges) | Strong perspective: drawn characters must be drawn to the lens; avoid placing characters at the edges |
| 28–35 mm | Standard narrative, walk-and-talk, patrol | Safe default for hybrid shots |
| 40–50 mm | Natural POV, medium close-ups | Easier perspective; good for faces |
| 65–85 mm | Isolation, compressing hallways, the Ghost at distance | Flat perspective; reduces sticker risk in 2D |
| 100+ mm | Voyeur, CCTV feeling | Shallow depth; extreme foreshortening is risky |
Use shallow depth of field (f/1.8–2.8) for intimacy; deep focus for "something is in the background".

## 3. Camera height and angle
- Eye-level for normal; low angle for threat; high angle for vulnerability; overhead for a "trapped" feeling; **under-bed camera ~10–20 cm off the floor** for Scene 7.
- Dutch tilt: sparingly (max ~3–5°, rare, for the breakdown moments).
- CCTV shots: high corner position, wide lens (≈ 2.8–4 mm equivalent), low-res, timestamp overlay, compression artifacts; **timestamp 01.23 in Scene 4**.

## 4. Movement
- Motivated moves only: follow, push-in (slow, increasing dread), pull-back reveal, whip-pan to jolt, handheld for Nara's panic (subtle; simulate with noise modifiers at low amplitude).
- **Camera move + 2D character test:** see `hybrid-2d-3d-integration.md` T2. Long arcs around a 2D character require redraws.
- Slow creeping push-in toward a closed door; hold on empty frames to create expectation; the Ghost enters at the edge of the frame or the background of a deep shot.

## 5. Composition
- Rule of thirds; negative space where the threat could appear; leading lines of corridors; frames within frames (doorways, mirrors, windows); depth layering (foreground silhouettes).
- Headroom/looking room: increase the looking room when Nara looks at something off-screen.
- Keep the Ghost at the edge of the light, at the end of the lines, or inside doorways.

## 6. Screen direction & the 180° rule
Establish a direction for patrol (e.g., Nara moves left → right through the first floor, up the stairs, then right → left in the second floor corridor — PROPOSED; lock in the Shot List). Define a **map of the house** and keep the stairs/room positions consistent (see `ENVIRONMENT_BIBLE.md`). The Ghost's travel direction consistently opposes Nara's during the chase, except the false departure.

## 7. Shot sizes & what they do
ECU eye (panic/smile) · CU face · MCU torso · MS · WS (body in space) · EWS (house exterior, night). Horror pattern: build with wide → medium → close; **break the pattern for the jumpscare** (slightly off-expected, e.g., a close frame that was a wide).

## 8. Shot-list discipline
Every shot has: ID (SC##_SH###), scene, duration (frames), size/angle/lens, movement, blocking, lighting intention, 2D/3D requirements (what is 2D, what is 3D, what is a proxy), audio cue, VFX, continuity notes, status. Use `shot-list-template.md`.

## 9. 2D–3D camera restrictions
Avoid: tight orbit around a 2D character; extreme dolly-zooms without a redraw; low camera hugging the floor where a character's feet occlude weirdly (unless tested); fast whip-pans with fine hand detail.
Prefer: lateral tracks, pushes along the lens axis, static with subtle drift, rack focus.

## 10. Scene 7 camera plan (PROPOSED)
Start at floor level beside the bed; Nara's face in the bed's shadow; the Ghost's feet enter; they walk away (camera stays — the audience believes it); a long beat of nothing; silence (7–10 s); slow tiny push; the smile appears **very close** from the side or upside-down in the gap. Preserve the false-departure deception: the Ghost's "leaving" shots must show believable evidence (steps recede, the door sound) — and one subtle tell (reflection, shadow, a breath, a fabric rustle) for a rewatch.
