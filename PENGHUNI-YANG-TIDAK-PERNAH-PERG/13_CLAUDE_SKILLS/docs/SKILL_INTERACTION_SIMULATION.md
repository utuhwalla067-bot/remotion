# TEST C + TEST D — Skill interaction simulation and usability review
**Method (honest):** a *desk-check walkthrough* performed by one model reading the 15 SKILL.md files and the shared references. It is **not** a live run of 15 separate Claude skills (that needs your Claude account; see INSTALL_AND_TESTING.md §D). It finds contradictions and gaps in the written instructions only. Evidence level: **EXECUTED (document review)**, not VERIFIED in Claude.

## Scripted shot: SC07_SH012 — "The Ghost's feet cross the gap and walk away (false departure)"
| # | Skill | What its instructions produce | Cross-check result |
|---|---|---|---|
| 1 | Director | Intention: audience must believe she left; human-weight steps; plant a retrospective tell; silence follows | Consistent with canon §6 and horror-direction §4 |
| 2 | Storyboard/DP | Low camera 0.10–0.20 m, floor level, lens ~28–35 mm, static, feet crossing a light stripe; flags 2D-3D risk (feet occlusion at floor level) and requires a test (T9) | Camera height agrees with `cinematic-camera-language.md` §10 |
| 3 | Blender Artist | Builds bed + clearance + proxies + contact marks | **GAP FOUND:** no minimum under-bed clearance was defined, so DP camera (0.10–0.20 m) and Nara's body might not fit → **FIXED:** clearance ≥ 0.30 m (PROPOSED) added to the Blender skill |
| 4 | Animation Designer | Ghost footsteps weighty/human for the false departure, one wrongness detail later; Nara held-breath micro-tremor; foot plants marked | Agrees with human-anatomy §9 and the Director |
| 5 | Lighting | Thin floor light stripe, flashlight off, cold rim on the Ghost, dress stays dark aged red, contact shadows under feet | Agrees with the DP; no conflict with Art Director (red reserved for Ghost/01.23) |
| 6 | VFX | Occlusion of the Ghost's legs by bed frame/skirt, depth/mist, edge refine; no extra FX before the reveal | Agrees; asks Blender for Z/mist/cryptomatte passes (exists in pipeline §7) |
| 7 | Sound | Steps recede, door click, ambience eases back, then music absent 7–10 s (3 variants) | Agrees with Director/Editor; measured gap |
| 8 | Editor/Colorist | Hold the shot, add marker on the gap, measure it, keep the Ghost dress dark in grade | Agrees |
| 9 | Continuity | Checks costume (dress), bed state, light states, time motif, camera axis | **GAP FOUND:** nobody owned the Ghost rules registry used by VFX/Animation → **FIXED:** Director drafts (PROPOSED), user approves, Continuity logs & verifies |
| 10 | Independent Auditor | Runs the canon gate; verifies the false departure and the measured silence from evidence; may REJECT | No conflict; independence preserved (reads canon before self-reports) |
**Result:** after 2 fixes, no remaining contradictory instructions found among the 10 steps. Residual risks: (a) shared files are **bundled per skill ZIP** and may not be readable in your Claude version (see INSTALL §D check 4); (b) many numbers are PROPOSED and need your approval.

## Test C extra: contradiction probes (grep-based)
`validate.py` canon checks: 567 passing checks, 0 failures; 12 "review" lines manually read — all are rejections, error-detection lists, correct dress colour, or the sample question — none contradicts canon. One false positive (an error-detection line quoting the wrong time format) was reworded.

## Test D — usability per skill (static review of the Example task in each SKILL.md)
| Skill | Sample task (abbrev.) | Specific enough? | Revision made |
|---|---|---|---|
| film-executive-producer | 12-week plan + risks | Yes: measure-first render estimate, ranges, risk register | — |
| cinematic-film-director | Direct Scene 7 | Yes | + Ghost rules registry ownership |
| screenwriter-script-doctor | Write Scene 1 | Yes: exact line, runtime estimate, PROPOSED flag | — |
| indonesian-horror-art-director | Rule on references + palette | Yes: uses the 19-image register | — |
| 2d-character-animation-designer | Nara calm vs afraid walk | Yes: numeric cycle rates, contact marks | — |
| blender-environment-artist | 2F corridor + forbidden room | Yes | + under-bed clearance |
| cinematic-storyboard-dp | Board Scene 4 | Yes | — |
| horror-sound-designer | Scene 7 audio | Yes: 3 gap variants | — |
| film-editor-colorist | Timeline + grade Scene 4 | Moderate: depends on the user's Resolve Free facts (skill asks) | — |
| independent-film-auditor | Audit an SH | Yes | — |
| cinematic-lighting-specialist | Security-room light | Yes | — |
| horror-vfx-supervisor | CCTV Ghost appearance | Yes | — |
| voice-acting-director | Senior warning line session | Yes | — |
| film-continuity-supervisor | Dress colour conflict | Yes | + registry logging |
| production-technical-auditor | Blender MCP request | Yes: UNVERIFIED stance | — |
**Not done:** actually running these prompts in Claude with the skills enabled → status "tested" remains ❌ for all 15.
