# CINEMATIC LIGHTING (3D world + lit 2D characters)

## 1. Look principles
Low-key, motivated, practical-driven. Every light has a **source in the world** (window moon, corridor bulb, flashlight, CCTV monitor glow, hallway fan light). Darkness has shape: keep readable silhouettes; protect the eyes/face of Nara; the Ghost lives at the edge of light.

## 2. Color language (PROPOSED — Art Director locks)
| Use | Color | Notes |
|---|---|---|
| Night exterior / moon | cold blue-teal, 4500–6500 K feel | low intensity, hard edges through louvers |
| Old interior bulbs | warm sodium/tungsten amber ~2400–3000 K | dim, flicker-prone |
| CCTV/monitors | cyan-green + white noise | emission + low flicker; light spill on Nara's face |
| Flashlight | neutral-warm white ~4000–5000 K, narrow cone | soft edge, hot center, dust in the beam |
| **01.23 incident** | red-tinted emergency/atmosphere | the Ghost's dress stays **dark aged red**, not glowing |
| Morning (Sc 8) | pale warm daylight, soft | contrast with night; safe but empty |
Red is reserved for the Ghost/01.23. Use sparingly so it stays meaningful.

## 3. 3D lighting setup (Blender)
- Key: spot/area from the motivated source; Fill: very low ambient (world strength 0.01–0.05) or bounce card; Rim: thin cool edge from the window to separate the character from the background; Practicals: emissive mesh + a small real light.
- **Light linking**/exclusion to stop unwanted spill. **Light groups** (Key, Fill, Practicals, Flashlight, FX) so intensity/color can be adjusted in compositing without re-render.
- Volumetrics: low-density fog/god-rays only in key shots (render cost).
- Exposure: set one reference exposure; test with a gray card; keep the histogram off clipped white; keep shadows from crushing everything (leave detail at ~2–5 % IRE for the grade).

## 4. Lighting 2D characters (cross-ref `hybrid-2d-3d-integration.md` §4)
Per shot, decide: painted lighting / relight via normals / grade layers. Create **a Light Diagram**: key direction, color, intensity, flashlight state, rim direction, bounce. The drawing must reflect it: face shading side, hand/flashlight glow, shadow side cooler/darker, rim on hair/shoulder.
- The Ghost's wet hair needs specular highlights along strands (tiny, cool), the pale face has low contrast with high-key edges; sunken eye sockets deep shadow; the dress retains the dark aged red even in blue light (desaturate, never turn purple/black unless approved).
- Nara's charcoal-gray uniform needs subtle fabric highlights to avoid merging with black shadows.
- Senior's dark-gray jacket similarly.

## 5. Shadows
- **Contact shadow**: tight, dark, soft; under shoes and under the hand on a surface.
- **Cast shadow**: from the proxy mannequin (or the plane's alpha); direction matches the key; shadow length consistent with the light height; shadow deformation across the 3D floor/stairs/wall.
- Ghost shadow rule: PROPOSED — shadow behaves wrong *only* in designated beats (late, early, absent, longer than possible). Must be approved & logged.

## 6. Scene lighting plans (PROPOSED summary)
Sc1 early dusk/blue hour to dark, warm gate light, cold house. Sc2 flashlight + CCTV light, long dark corridors with pools of light. Sc3 mostly dark; the stairs top light leaking. Sc4 monitor glow → red/flicker → blackout beats. Sc5 flashlight only, dust, forbidden room with unusual light (a clue source). Sc6 chaos: shifting light, swinging flashlight. Sc7 under-bed: a thin stripe of light at the floor, the Ghost's feet crossing it; flashlight off. Sc8 morning. Sc9 home: ordinary light with one wrong shadow.

## 7. Flashlight rules
The beam is a real 3D spot light + a 2D hand glow; the beam's origin follows the hand frame by frame; the beam shakes with fear; the flashlight dims/flickers only as a story beat (log it); battery logic must not contradict.

## 8. Continuity
Light diagram per shot; same time-of-night means similar practical states; practicals on/off logged in the continuity log; 01.23 look defined once.

## 9. QC checks
Key direction matches · contact shadow present · rim separates · no flat gray · no clipped highlights · character not brighter than the light source implies · red used consistently · flashlight lights the set · exposure stable between shots · eyes readable (Nara) · Ghost not over-lit.
