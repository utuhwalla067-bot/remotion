# HYBRID 2D–3D INTEGRATION (Blender world + genuine 2D character animation)

Principle: the audience must believe the 2D character stands **in** the room. Nothing is assumed: lighting, shadows, occlusion, scale and ground contact are all **built and tested**.

## 1. Recommended pipeline (PLANNED — validate with tests in §8 before approving)
1. **3D world & camera** in Blender (final camera, animated if needed). Export camera data and a **guide/proxy** (low-poly human-scale mannequin, invisible in final) for blocking, scale and shadow casting.
2. **2D animation** is drawn *per shot* **against the actual camera view** (frame-exported camera plates / proxy-silhouette guides at the production resolution), not generic turnarounds dropped in.
3. **Placement in Blender** — each drawn frame is a textured plane (or image-sequence plane / Grease Pencil objects for line-art workflows) positioned at the proxy's location. Planes are **camera-facing or perspective-correct for the shot** (decide per shot; see §3). Characters never become the "static image dragged around": the drawing changes every frame.
4. **Light/shadow**: proxy casts shadow onto the 3D set (shadow-catcher, or the plane's own alpha casting), receives lighting through **normal/ramp/rim/shade layers** (see §4).
5. **Render passes**: 3D world beauty (+ depth/Z, mist, AO, shadow-only, cryptomatte/object ID, emission, light groups) and 2D character passes (color, shade, rim, alpha) → composite (Blender compositor or Resolve Fusion tab; verify what Resolve Free supports before depending on it).
6. **Finish**: grain/halation/lens artifacts applied **on the combined image** to glue the two media.
> Not required that Blender is used for the 2D drawing; any tool the user chooses (Blender Grease Pencil, Krita, other) is fine if outputs are transparent PNG/EXR sequences at the shot frame rate. Do not assume unavailable software.

## 2. Frame rate & temporal consistency
- Film at 24 fps. Character animation may be drawn "on twos" (12 drawings/s) or "on ones" for fast motion/fear; the 3D camera and world render on ones. **Mixing is a style decision** — approve per shot and keep it consistent within a sequence (e.g., characters on twos with fast moments on ones, steady across the film).
- Avoid "boiling" line/texture (random jitter) unless intended for the Ghost; if used, lock it as a Ghost trait.
- Keep stroke weight, color and shading style stable shot-to-shot (see Model sheet & Lighting breakdown).
- Camera moves must not cause the 2D drawing to slide; parallax must make sense (drawing is placed in depth).

## 3. Perspective, scale, ground contact
- Match the drawing's perspective to the shot camera (focal length, height, tilt). Wide lens + near camera = strong distortion; draw accordingly or limit the shot.
- **Scale**: Nara ≈ 1.70–1.75 m, Senior ≈ 1.65–1.70 m, Ghost ≈ 1.60–1.65 m (PROPOSED values; lock them in the model sheet). Use doorframes (≈2.0–2.1 m), stair risers (≈0.17–0.18 m) as anchors.
- **Ground contact**: feet must hit marked 3D floor points. Any foot plant in the drawing has a mark on the proxy. Reject floating/sliding feet.
- **Camera angle restrictions**: when a character turns from front to back in a camera move, check the plane orientation; use multi-plane/segment tricks only when the drawing remains a drawn volume (never flat cardboard parallax between limbs).
- For extreme angle changes (e.g., top-down), re-draw. Do not warp the image by more than ~10–15 % perspective skew.

## 4. Lighting and shading of 2D characters (never automatic)
- **Key direction match**: the light direction on the drawing must match the dominant 3D light. Maintain a per-shot light diagram.
- Techniques (choose per shot; document in the Lighting Breakdown):
  a. **Painted lighting** drawn per frame by the animator (most controllable, most expensive).
  b. **Normal-map/shading-ramp** from the proxy/Grease Pencil "volume" to re-light the drawing in Blender.
  c. **Color-grade layers**: shade/rim/ambient-bounce as separate mattes and recolored by the 3D scene's light color.
- **Flashlight beam**: Nara's flashlight must light the 3D set (spot light) and also create a hot-spot, falloff and a rim on the character's hands/face. The beam must obey the object's aim frame by frame.
- **Ghost**: no warm bounce; add a slight cold rim even in a warm room; the dress retains the dark aged red despite lighting color (see Lighting reference).
- **Contact shadow** (soft, dark, tight under the feet) + **cast shadow** (directional, from the proxy). Both mandatory for grounded characters unless the Ghost's missing shadow is a **deliberate, approved** beat (PROPOSED idea: Ghost casts a shadow only when she wants).

## 5. Occlusion and depth
- Each character plane sits at a true depth; foreground props (bed frame, door, furniture) must occlude the 2D drawing correctly. Use the depth pass or place geometry so Z-buffer occlusion works; or produce hand-matted occluder layers.
- Hair/hand overlaps with 3D furniture: check edges (no halo/fringe from alpha).
- Atmospherics (dust, volumetric light, haze) must sit **in front of and behind** the characters at correct depth; add mist pass.

## 6. Interaction with 3D props
- **Hands/props**: when a 2D hand touches a 3D object (door, handle, bed rail), the contact point is marked and the 3D object moves with its own animation synchronized frame-by-frame (e.g., a door swings as the hand pushes). Use the 3D prop as the "constraint" and draw to it.
- **Selected objects drawn in 2D** (e.g., flashlight in hand, radio, the Ghost's hair): list them in the *Object Style Register* (2D vs 3D). Default: **world/props = 3D; character-attached objects (flashlight, radio) = 2D with 3D light effects.** Need approval to change.
- Bed in Scene 7: bed = 3D; Nara lying in the under-bed gap = 2D, occluded by the bed frame/skirt and lit by the leaked light; the Ghost's feet/legs/face enter through gaps.

## 7. Compositing rules
- Premultiplied alpha handling consistent (PNG straight alpha vs EXR premultiplied—document the choice).
- Color space: scene-linear working space; the 2D art converted with the correct input transform; consistent view transform (Filmic/AgX/Standard decision per project, locked in the project file).
- Edge: 1 px edge refine; avoid dark/white outlines unless a style choice; add subtle light wrap from the 3D background.
- Add shared **grain, halation, vignette, lens dirt** once over the final combined layer.

## 8. Mandatory integration tests (must be PASSED and recorded before pipeline approval)
Record each test in `animation-test-template.md` form (store in `08_ANIMATION_AND_VFX/tests/`).
| Test | Setup | Pass condition |
|---|---|---|
| T1 Ground & scale | Walk a 2D walk cycle along a marked 3D floor path through a doorway | feet planted to marks, no sliding, correct height vs door |
| T2 Camera move | Dolly-in + pan with the character standing and walking | no sticker feel; perspective plausible; stable alignment |
| T3 Contact + cast shadow | Character crosses a lamp pool | contact shadow stays attached; cast shadow direction correct |
| T4 Occlusion | Character passes behind/in front of a table, bed frame, doorframe | correct occlusion; no halo |
| T5 Flashlight | Character sweeps the flashlight over wall + himself | beam lights set; hot-spot on drawing; no light leaks |
| T6 Colored light | Pass through a red light (the 01.23 look) | drawing recolors plausibly; the Ghost dress stays dark aged red |
| T7 Prop interaction | 2D hand opens a 3D door | contact stable; door moves with the hand |
| T8 Frame rate | Mix on twos vs ones next to a 3D camera move | consistent judder; no pop |
| T9 Under-bed | Nara lies behind a bed skirt gap; the Ghost's feet cross the frame | occlusion, depth, light leaking, scale |
| T10 Export-to-Resolve | Export image sequence + audio, import to Resolve Free | opens; correct frame rate/color; no unsupported feature |
Pipeline status codes: NOT RUN / FAILED / PASSED-with-notes / PASSED. **Production pipeline is APPROVED only when T1–T10 are PASSED (or user waives with a note).**

## 9. Common failures and fixes
| Symptom | Likely cause | Fix |
|---|---|---|
| Sticker feel | No contact shadow, no light wrap, no depth cue | Add contact shadow, light wrap, atmospherics at depth |
| Floating | Foot marks wrong; camera height mismatch | Re-mark contact on proxy; re-draw to camera |
| Sliding | Stride vs movement speed mismatch | Match the world-space speed to the stride length |
| Lighting mismatch | The drawing's light direction ≠ the 3D key | Repaint/relight, or change set light for the shot |
| Halo | Alpha edge | Erode/defringe; premultiply consistently |
| Flat parallax | One plane for whole body in strong move | Redraw per camera position or restrict camera |
| "Pasted" look | Different grain/sharpness | Unified grain/blur/chroma aberration |
