# HUMAN ANATOMY AND MOTION (2D characters in a 3D world)

Goal: every human reads as a real body with weight, balance, and intention. Characters are **2D drawn animation**, but built on a real skeleton model.

## 1. Proportions (use as construction, then stylize consistently)
- Adult ≈ 7.0–7.5 heads tall (realistic-leaning; choose one number per character and lock it on the model sheet).
- Shoulder width ≈ 2–2.5 head-widths (men). Hips narrower than shoulders for Nara; Senior Worker broader through the torso/waist ("stocky").
- Elbows at waist level, wrists at crotch level, fingertips mid-thigh. Knees ~ halfway down the leg.
- Foot length ≈ 1 head height. Hand length ≈ face height (chin to hairline). **Ghost** hands: fingers visibly longer than a normal hand (suggest ~1.25–1.4× middle-finger length) — a deliberate, constant design trait.
- Nara ≈ 24–26 y.o., lean athletic-ordinary; Senior Worker ≈ 55, shorter, heavier mid-section, slightly rounded shoulders, slower joints.
- Keep a locked height ratio chart (Nara : Senior : Ghost) in the model sheets and in Blender as a scale proxy.

## 2. Joint and skeleton rules (drawing/animating)
- Neck: head sits forward of the spine; the head rotates ~70–80° each way; tilt limited.
- Shoulder girdle: shoulders move up/forward/back independently of the arm; the clavicle drives the raise.
- Spine: S-curve; twists in the thoracic region; the pelvis and ribcage counter-rotate in walking.
- Hip: ball-and-socket, but legs do not splay unnaturally; knees bend only backward; elbows only forward.
- Wrist and ankle flex are limited; hands have a natural resting curve (never fully straight fingers unless tense).
- Do not let limb lengths change between frames (volume/length stays; only squash in soft tissue and clothing).

## 3. Center of gravity, balance, weight
- Standing: line of gravity drops from the head through the spine to the area between the feet.
- Any pose must pass the **balance check**: the COG is over the base of support unless the character is mid-fall/mid-step (then the next frame must catch it).
- Weight: a heavier body has more anticipation, slower settle, more overlap; Nara carrying a flashlight/radio has asymmetrical weight in the arms.
- **Foot contact**: record every foot plant (frame number). A planted foot **does not slide**. Sliding = reject.

## 4. Walk cycle (never a mechanical loop)
Base: 12 frames/step at 24 fps for a relaxed adult ≈ 1 step ≈ 0.5 s (≈ 2 steps/s). Key poses: **Contact → Down (passing low) → Passing → Up (high) → Contact**.
- Pelvis drops at Down, rises at Up; ribcage counter-rotates against the pelvis; arms swing opposite to legs with delay (follow-through).
- Heel strikes first, rolls through the foot, toe pushes off.
- **Break the loop:** vary stride length ±5–10%, vary head/gaze, add a hitch, a slight shoulder asymmetry (flashlight arm swings less), and change rhythm with emotion. Never reuse an identical cycle back-to-back more than once without variation.
- Senior Worker: shorter stride, wider stance, a little roll in the pelvis, slower arms.

## 5. Run cycle
Flight phase exists (both feet off the ground). Forward lean proportional to speed; arms bent ~90° and pump; longer stride, more vertical bounce at jog, less at sprint. Impact compresses the body at each footfall. **Running must never look like a sliding image**: foot contacts must be planted in world space in the 3D scene and the body must show vertical bob and lean.

## 6. Turning, sitting, standing, bending, crouching, crawling
- **Turn:** eyes lead, then head, then shoulders, then hips, then feet (pivot on the ball of the foot). Reverse the order for a startled turn (everything snaps, then settles).
- **Sit:** hips back, knees bend, COG shifts forward first; **Stand:** forward lean before the rise. Both use the hands for support when tired/injured.
- **Bend/crouch:** hinge at hips and knees, keep the spine curve; weight shifts to the toes/balls of the feet; balance with the arms.
- **Crawling / sliding under a bed (Scene 7):** opposite arm/leg rhythm or a low drag; shoulders and hip alternate; the head stays turned to watch; chest breathes against the floor; pace slows near the Ghost; minimal noise.

## 7. Breathing, eyes, face, hands
- Breath cycle: calm ≈ 12–16/min (~4 s), fearful ≈ 25–35/min and shallow; held breath is a performance beat (chest still, a tiny tremor, neck veins/eyes tense). Draw breathing on the torso, shoulders, and neck—not only the mouth.
- Eyes: saccades, blinks every 3–6 s (more when anxious), pupils on the point of interest; a gaze leads the head turn by 3–6 frames; do not hold a dead stare except for the Ghost.
- Face: asymmetry in real expressions; a fear brow (inner brows up, upper eyelids wide), the mouth is rarely symmetrical; micro-expressions at 2–4 frames.
- Hands: grip changes with the object; flashlight grip is a tight hold with the thumb on the switch; radio is held at the chest/ear; fear → finger tremor, tightened grip.

## 8. Emotion-driven movement
| State | Nara's movement |
|---|---|
| Normal (Sc 1–2) | Relaxed gait, upright posture, shoulders loose, head scanning smoothly |
| Uneasy (Sc 2–3) | Shorter strides, more frequent flashlight scans, shoulders slightly raised, pauses |
| Terrified (Sc 4, 6) | Chest tight, breath shallow, jerky head turns, knees bent, weight forward, clumsy hand work, stumbles |
| Hiding (Sc 7) | Minimal motion, held breath, micro-tremor, eyes tracking, hand over mouth |
| Aftermath (Sc 8–9) | Fatigue, heavy steps, delayed reactions, hypervigilance |
Senior Worker: a calm, rehearsed demeanor with a hint of avoidance; slows more, glances at the stairs/ceiling.

## 9. The Ghost — deliberate violations (must be consistent)
Allowed deviations (document the ones used in the Ghost motion bible; do not mix randomly):
- **Stillness without breath**: no chest motion.
- **Delayed/impossible head angle** (e.g., turns >90° past anatomical limit) — reserve for key beats.
- **Cadence break**: moves in held poses with fast snaps (like dropped frames), or moves smoothly when the world is silent.
- **No foot-contact weight** when stalking (hover/glide), except when she wants to be heard.
- **Hair/dress obey their own wet physics** and move against the air currents.
- Rule: the **more human the Ghost looks, the more wrong one detail must be.** Constant identifiers: pale face, long wet black hair, dark sunken eyes, thin body, long fingers, dark aged red dress.
- For Scene 7 the "pretend to leave" must use **believably human, weighty footsteps** for a few beats (so the audience believes) and then a flaw, plus the wide smile reveal.

## 10. Reference & test workflow
1. Shoot or find reference footage (self-shot video, public reference you are licensed to use) for each action.
2. Rotoscope-style analysis: mark the contact/passing/up/down frames.
3. Thumbnails → rough key poses (with COG line and foot plants) → breakdowns → inbetweens (timing chart/spacing).
4. Test in Blender on a ground plane with a scale proxy (see `hybrid-2d-3d-integration.md`).
5. Pass **Animation Test Template** checks; reject on any failure of the lists below.

## 11. Automatic rejection list
Papercut look · cutout/limb-plate puppet · sticker feel · sliding feet · identical looped cycle · floating weight · impossible joints for humans · constant limb length changes · same movement in calm vs fear · a static image panning across the scene · missing breathing in held shots (humans) · character not grounded.
