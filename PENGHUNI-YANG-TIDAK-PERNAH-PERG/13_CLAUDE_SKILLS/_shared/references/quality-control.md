# QUALITY CONTROL

## 1. QC levels
- **L1 Self-check** (department, before handoff). **L2 Peer/Continuity check** (Continuity Supervisor at each handoff). **L3 Independent audit** (Independent Auditor: quality; Production Technical Auditor: technical). **L4 User approval.**

## 2. Verdict vocabulary
`APPROVED` · `APPROVED WITH NOTES` · `REVISE` (specific fixes, resubmit) · `REJECTED` (fails an agreed requirement) · `BLOCKED` (cannot evaluate: missing evidence/tool). Auditors must be able to issue REJECTED. A verdict always cites the requirement violated and the evidence.

## 3. Severity
S1 Critical (canon violation, unusable file, forbidden look, broken Sc 7 mechanic) · S2 Major (visible quality failure) · S3 Minor · S4 Polish. Any open S1 = no approval.

## 4. Canon gates (auto-fail)
Papercut/cutout/sticker/sliding look · fully 2D world or 3D-character requirement · Ghost dress not dark aged red · time motif not 01.23 · wrong character identity/age/costume · real security uniforms/logos/brands visible (e.g., radio brand text) · Gothic/Victorian/Western haunted house · province/ethnicity assigned without approval · Sc 7 false departure missing · no 7–10 s music gap · scene order changed · warning line altered · Indonesian language not used · uncredited/unlicensed asset.

## 5. Audit dimensions and checks
| Dimension | Checks |
|---|---|
| Story | 9-scene order, beats land, logic, dialogue natural Indonesian, warning line exact, stakes escalate |
| Visual | Setting identity, color language, character consistency, composition, readability, no Western gothic |
| Animation | Anatomy, weight, foot contact, breathing, eyes, emotion shifts, no loops, the Ghost's deviations consistent |
| 2D–3D | Scale, contact shadow, cast shadow, occlusion, lighting direction, camera, frame-rate, edges |
| Audio | Clean, sync, the 7–10 s gap, motif, ghost voice, loudness, no clipping |
| Continuity | Costume, props, spatial map, time (01.23), lighting states, camera axis |
| Technical | Files open, paths, versions, render settings, color space, codecs, frame counts, hash, Resolve compatibility |
| Cinematic | Pace, tension, shot variety, emotional arc, scares earn their place |

## 6. Evidence rules
No evidence → no PASS. Acceptable evidence: file listing with sizes/dates, hash, screenshot/frame grab with filename + frame number, render log, command output, test scene results, waveform/loudness report. Never fabricate results; if you couldn't test, write `NOT TESTED` and why.

## 7. Independence rules for the Independent Auditor
Reads the canon & requirement documents, **not** other departments' self-assessments first. Forms a verdict, then reads the notes. May request evidence. Does not pre-clear findings. Does not fix; reports. The user (not another skill) can overrule a rejection and the overrule is logged.

## 8. Report format
Use `qc-report-template.md`; save as `12_QC_AND_AUDIT/QC_<scope>_<YYYYMMDD>_v###.md` and summarize in the root `QC_REPORT.md`.

## 9. Regression
After a fix, re-test the failed items **and** adjacent items (lighting change → re-check continuity and grade). Maintain a "known issues" table with status.
