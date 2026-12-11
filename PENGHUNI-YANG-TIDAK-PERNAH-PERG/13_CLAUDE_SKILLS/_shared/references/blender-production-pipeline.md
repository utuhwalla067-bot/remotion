# BLENDER PRODUCTION PIPELINE (Windows 11, Blender installed, Resolve Free)

## 0. Honesty rules
- The Blender version on the user's machine is **UNKNOWN until verified** (ask the user for Help → About / or `blender --version`). Do not assume features of a specific version.
- Do not claim a scene "works" unless it was actually opened/rendered; log: planned / executed / verified.

## 1. Project setup
- Folder: `07_BLENDER/` → `scenes/`, `assets/` (linked libraries), `textures/`, `renders/`, `cache/`, `tests/`, `scripts/`.
- Master file `PENGHUNI_house_MASTER.blend` (environment library) → per-shot files link/append from it (collections, library overrides). Never edit master from a shot file.
- Units: Metric, scale 1.0; 1 BU = 1 m. Apply scale (Ctrl+A) on all objects. Forward −Y, Z up.
- Frame rate 24; resolution per approved format; the color management set once (AgX/Filmic/Standard — user decision) and recorded.
- Naming: `ENV_Hall_Floor_001`, `PRP_Radio_001`, `LGT_Hall_Window_Key`, `CAM_SC07_SH012`, `PROXY_Nara`, `COL_` collections. No spaces, no "Cube.001".
- Versioning: see `file-and-versioning-rules.md`.

## 2. Collections
`00_CAMERAS` · `01_ARCH` (walls, floors, ceilings, stairs, doors, windows) · `02_FURNITURE` · `03_PROPS` · `04_LIGHTS` · `05_PROXIES` (proxy mannequins, hidden at render) · `06_CHARACTER_PLANES` (2D placement) · `07_FX` · `08_HELPERS` · `99_DISABLED`. Use view-layer/ render visibility consistently.

## 3. Modeling the Indonesian colonial house (modular)
- Modules: floors (tegel patterns), walls with wainscot, doors/louvres (jalousie), windows with wooden frames, transoms/ventilation openings (bovenlicht), columns, veranda, ceiling (wood/plaster), staircase (teak), the corridor (second floor), forbidden room at the corridor's end, security room (CCTV monitors, desk, a chair, a logbook), a bedroom (bed for Scene 7).
- Aged but cared-for: peeling paint, damp stains, scratched floors, dusty teak, fan with slightly bent blades. No Gothic arches, no Victorian ornament, no chandeliers with candles.
- Scale checks with proxies (door 2.1 m, ceiling 3.5–4.5 m for colonial, stairs rise 0.17 m).
- Geometry for camera-ready: only model what the cameras see; use bevels sparingly; ensure the floor-contact geometry is clean for shadows.

## 4. Materials (Principled BSDF; Cycles/Eevee decision per test)
Teak wood, terrazzo/tegel (encaustic patterns), whitewash plaster with damp stains, rusted metal, fabric (mosquito net, batik-like pattern → generic, not a region), glass with dirt, CRT/LCD monitor emission for CCTV. Use trim sheets and tileable textures to keep the VRAM low. **Texture sources must be licensed** (CC0 / self-made / purchased with license recorded in `04_PROPS_AND_ASSETS/ASSET_LICENSES.md`).

## 5. UV and textures
Non-overlapping UVs for baked maps; consistent texel density (e.g., 512 px/m for far, 1024 px/m for near); no stretched UVs (checker test); 2K max for most, 4K for hero surfaces.

## 6. Lighting in Blender (cross-reference `cinematic-lighting.md`)
Practicals as emissive + actual lights, light linking for flashlight/shadows, light groups for relighting in compositing, volumetrics (low density; costly).

## 7. Render settings (starting points to be tested on the user's GPU)
- Eevee Next (fast, good for testing/horror; check shadows/AO/SSR/volumes) vs Cycles (physically accurate, noise). **Decide per shot with timing**: record render time/frame on the user's machine, then calculate full-film time (frames = runtime × 24; 13 min ≈ 18,720 frames; at 2 min/frame ≈ 26 days single machine, which is **a risk to flag to the Executive Producer**).
- Cycles: Denoise (OpenImageDenoise, GPU option), samples 64–256 test; max bounces 6–8; clamp indirect 3–10; light paths caustics off.
- Output: OpenEXR multilayer (16-bit half) for passes; PNG 16-bit for plates; avoid MP4 as a master.
- Passes: Combined, Z, Mist, Normal, AO, Shadow, Emission, Cryptomatte (Object/Material), Light groups.
- Use **Shadow catcher / holdout** for 2D layer placement as needed.

## 8. Optimization
Instances for repeated objects; decimate far; proxies; texture size; limit volumetrics; render per-shot minimal geometry; persistent data; tile sizes; GPU denoise; turn off unseen lights; bake the lighting for static background if the camera is static (optional).

## 9. Preparing a shot file
1. Link the environment collection; 2. add camera (lens, sensor, DOF, track); 3. add proxy mannequins with the blocking; 4. add the 2D character plane/placeholder system; 5. lights; 6. render layers/passes; 7. a test render (low res); 8. verify with `qc-report-template.md`; 9. log.

## 10. Python/MCP automation (only if verified)
- Python in Blender is available (`bpy`). Scripts must be saved in `07_BLENDER/scripts/` and **run only with the user's approval**, on a **copy** of the .blend.
- **Do not assume a Blender MCP server exists/works.** If the user wants one, the Technical Auditor must verify: source, version, permissions, local-only network, and that it's limited to the project folder.
- Always prefer plain files (.blend, scripts, notes) over claims of remote control.

## 11. Test scenes required (see `hybrid-2d-3d-integration.md` §8)
`07_BLENDER/tests/TEST_T1_GroundScale.blend` … `TEST_T10_ExportResolve.blend`.

## 12. Common failures
Unapplied scale · missing textures (use relative paths, pack or keep within the project) · Z-fighting · normals flipped · too-bright emissive spill · light leaks at wall corners · render time explosion from volumetrics · camera clipping planes · fireflies (clamp/denoise) · linked-library path breaks on moving folders.
