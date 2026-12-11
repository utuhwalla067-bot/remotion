# HORROR AUDIO DESIGN

## 1. Sound identity (PROPOSED — Sound Designer proposes, user approves)
Pillars: (1) **room tone as a character** (old timber, ceiling fans, tropical night insects, distant traffic fading to nothing); (2) **negative space** — silence is a composed event; (3) **domestic sounds turned wrong** — a ceiling fan stuttering, a radio with a woman's breath inside static, a wall clock that ticks wrong near 01.23; (4) a **signature motif**: a low, slow, wet-sounding drone + a 3-note motif or non-melodic sound tied to 01.23 (not a generic Western orchestral stinger); (5) Indonesian sonic texture used respectfully (e.g., distant ambient from a mosque loudspeaker or kentongan *only if* the setting is approved — otherwise omit region-specific signifiers).

## 2. Layers
| Layer | Content |
|---|---|
| Ambience | Interior room tone per space, exterior night, HVAC/fan, insects (check realism for locale) |
| Foley | Footsteps (shoes on tegel/wood/stairs), cloth (uniform nylon/cotton, Ghost's wet dress), keys, flashlight click, radio click, door handles, bed frame creak |
| Hard FX | Door slams, glass, thumps overhead, CCTV buzz |
| Voice | Dialogue (Indonesian), breaths, whispers, Ghost voice |
| Music/score | Drones, textures, sparse motif; ends before the Sc 7 jumpscare |
| Design | Risers, sub-drops, reverse sounds, tonal shifts at 01.23 |

## 3. Ghost voice processing (PROPOSED)
Source: a real human voice (low whisper + breathy exhale), not a monster filter. Processing: slight pitch variation (not obvious), formant shift small, doubling with a delayed layer 20–40 ms, wet convolution reverb (tiled room) but *dry close-mic* in proximity moments for intimacy, subtle high-pass 120 Hz, de-esser off for unsettling sibilance (careful of clipping), gated breath. Voice appears *inside* the radio static and *behind* Nara in the mix. Ghost never speaks plain explanatory lines unless approved.

## 4. Sound perspective & 2D–3D
Audio follows the **3D camera** (distance, occlusion through walls, reverb of the room), not the 2D drawing size. Pan with screen direction; use low-pass filtering for occlusion (walls), and early reflections for corridor length. Distance cues: level, HF loss, reverb ratio.

## 5. Scene-by-scene intentions (PROPOSED)
Sc1 normal world sounds + first hint of wrongness. Sc2 radio chatter, CCTV hum, footsteps; first anomalies as tiny glitches. Sc3 overhead footsteps & dragging; the audience hears from below the ceiling. Sc4: at **01.23** audio dips, the clock/CCTV sync noise, the Ghost's breathing in the room. Sc5 quiet exploration, door wood groan, the room's special tone. Sc6 pulse + fear breath + chase foley; radio static betrays position. **Sc7 plan below.** Sc8 daylight birds/ambience, sparse. Sc9 domestic ambient + a final wrong sound.

## 6. Scene 7 audio plan (LOCKED mechanics, PROPOSED details)
1. Under-bed: close breath, heartbeat low, cloth; muted ambience.
2. The Ghost enters: footsteps with human weight; stop near the bed; the pause.
3. The Ghost "leaves": steps recede, a door click; ambience eases back (false relief).
4. **Music disappears for ~7–10 s** before the jumpscare — music/score gone completely; the tone bed thinned to room tone; avoid any new loud elements. Provide 3 cut versions (7 / 8.5 / 10 s) for the user to choose.
5. Jumpscare: the tell-tale *tiny* sound (fabric, wet hair drip, a breath), then the smile reveal with a controlled impact (sub drop + dry exhale), no excessive loudness; limit peak (see loudness).
6. Aftermath: ringing/tinnitus-like tone, fade to silence.

## 7. Mix & loudness
Working: 48 kHz / 24-bit. Dialogue anchor around −27 to −24 LUFS dialogue-gated; target overall integrated loudness ~ −23 LUFS (EBU R128) for festival/broadcast or ~ −16…−14 LUFS for online (user decides); true peak ≤ −1 dBTP. Dynamic range: keep wide; quiet = truly quiet; protect the viewer's ears at the jumpscare (limiter). Stems: DX, FX, FOLEY, AMB, MX, GHOSTVOICE. Provide a 5.1 only if the user asks; stereo is baseline.
Tools: **DaVinci Resolve Free Fairlight has limits** (some FX/noise reduction/ADR/ multiple features restricted in Free; verify on the user's install before relying on it); alternatives: Audacity, Reaper (evaluation), Ardour, free VSTs — each must be verified/licensed; do not assume.

## 8. Original music
Original score only (no copyrighted tracks). Plan: cue sheet with ID, scene, timecode in/out, instrumentation, intensity, motif; temp tracks must be licensed or omitted. Use `audio-cue-sheet-template.md`. Provide a music-free master (stem) for the user's flexibility.

## 9. Delivery & QC
Check: sync (±1 frame), no clipping, no pops, phase check/mono compatibility, noise floor, dialogue intelligibility (Indonesian), the music gap in Sc 7 measured, the 01.23 motif sonic consistency, loudness report.
