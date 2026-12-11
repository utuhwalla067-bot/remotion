# EDITING AND COLOR GRADING (DaVinci Resolve Free)

## 1. Resolve Free — assume nothing, verify
Typical Free limits (verify against the user's installed version; these change): max UHD/4K timeline resolution & 60 fps; no multi-GPU; no some AI/Neural Engine tools, advanced noise reduction (spatial/temporal NR limited), no some Resolve FX (e.g., film grain, lens blur in some tiers — check), no 10-bit H.264 export in older versions, no HDR tools, no some audio FX; collaboration disabled. If a feature isn't available, plan a workaround (e.g., render grain in Blender/compositor, use other free tools).
Rule: before promising any feature, the Editor lists it as **VERIFIED IN FREE / NOT VERIFIED / NOT AVAILABLE**.

## 2. Project setup
Timeline: 24 fps, approved resolution/aspect; color science: DaVinci YRGB Color Managed or ACES (user choice; record); input color space for EXR/PNG sequences set accordingly; import image sequences as clips; audio stems on separate tracks; naming `SC07_SH012_v003`.
Folders: `10_EDITING/` → `projects/`, `cuts/`, `exports/`, `LUTs/`, `reference/`.

## 3. Editorial structure
- Assembly (per the shot list) → rough cut (story/timing) → fine cut (rhythm) → locked cut (picture lock) → sound lock → grade → finishing → delivery.
- Runtime budget vs pacing map (see `horror-direction-and-pacing.md`); report variance to the Director & Executive Producer.
- Cut rhythm: let wide shots breathe; avoid dense cutting in fear-hold shots; match-cut on 01.23 objects; use J/L cuts for sound-led dread.
- Fix hybrid problems in the edit only when cheap; otherwise return to the department with a **Fix Request**.
- Never cut beats that carry the false departure or the 7–10 s music gap; the Editor verifies the gap in the timeline (marker + measured).

## 4. Color grading (cross-ref `cinematic-lighting.md`)
Order: primary balance (exposure/contrast/white) → look (teal/amber split, restrained) → shot matching (3D vs 2D match) → secondary (isolate the Ghost's dress: **dark aged red**; skin tones: medium-brown natural) → vignette/grain/halation → QC (scopes).
- Skin: Nara and Senior medium-brown; keep it between the "skin tone line" on the vectorscope; avoid orange/pale shift.
- Ghost pale face: lifted but not clipped; dress red kept dark/desaturated; the hair black retains detail.
- 01.23 look: lowered saturation overall, red accent, slightly crushed blacks, a hint of cyan shadows.
- **Unify the 2D–3D**: final grain + softness + the same highlight roll-off over everything.
- Avoid crushing: keep detail ≥ 2 % in shadows; clip warnings on scopes; legal range.

## 5. Titles, subtitles, language
Indonesian subtitles (burned-in or SRT) — optional English subtitles for festivals (user decision). Title style and credits must not use real organization logos. On-screen text for 01.23 consistent.

## 6. Export / delivery (PLANNED options)
| Deliverable | Spec |
|---|---|
| Master (archive) | ProRes 422 HQ (if available on Windows in Free) or DNxHR HQX; or lossless image sequence + WAV |
| Web/festival | H.264/H.265 MP4, 24 fps, ≤ 50 Mbps for 1080p (user's choice), AAC 320 kbps, stereo, −1 dBTP |
| Audio | WAV 48 kHz 24-bit stems + mix |
| Subtitles | .srt (UTF-8) |
| Poster/stills | PNG |
Verify the codec availability on the user's Resolve Free (H.265 encode may be GPU-dependent, ProRes encode on Windows may not be supported in Free — verify!). Run the final QC: play the file in 2 players, check the duration, frames, audio sync, black frames, subtitle encoding, and a file hash.

## 7. QC checklist
Picture lock tracked · duration matches approved · no flash frames · the Sc 7 music gap measured · audio sync · grading consistent (scopes) · no clipped red channel at 01.23 · subtitles correct & spelled · the exports play · version log updated.
