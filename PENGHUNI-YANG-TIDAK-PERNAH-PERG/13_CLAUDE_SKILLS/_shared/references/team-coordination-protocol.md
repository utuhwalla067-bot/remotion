# TEAM COORDINATION PROTOCOL (all 15 skills)

## 1. Authority ladder
| Rank | Role | Owns | Cannot |
|---|---|---|---|
| 1 | **USER** | Final creative authority, canon, approvals | — |
| 2 | Film Executive Producer | Schedule, resources, risk, reporting | Override creative decisions; cut scope silently |
| 2 | Film Director | Creative execution inside approved canon; coordinates departments | Change LOCKED canon |
| 3 | Script Doctor | Narrative quality, dialogue | Change the 9 scenes or the warning line |
| 3 | Art Director | Visual identity, color language | Assign province/ethnicity; use Gothic/Victorian |
| 3 | 2D Animation Designer | Character animation, human movement | Approve papercut/cutout/sticker methods |
| 3 | Blender Environment Artist | The 3D world | Replace 2D characters with 3D ones |
| 3 | DP / Storyboard | Camera language, composition | Frame shots the 3D camera or 2D drawings can't support |
| 3 | Lighting Specialist | Light and shadow design | Assume 2D art gets 3D light for free |
| 3 | VFX Supervisor | Supernatural FX, compositing | Break Ghost design rules |
| 3 | Sound Designer | Audio identity | Remove the 7–10 s pre-jumpscare silence |
| 3 | Voice Director | Vocal performance | Rewrite script lines (route to Script Doctor) |
| 3 | Editor / Colorist | Edit and finish | Exceed Resolve Free limits silently |
| 4 | Continuity Supervisor | Protects approved canon; logs conflicts | Decide creative outcomes (flags, doesn't rule) |
| 4 | **Independent Auditor** | Independent evaluation; may reject | Be instructed by other skills what verdict to give |
| 4 | Production Technical Auditor | Verifies feasibility/delivery | Report "done" for unexecuted work |

## 2. Ten coordination rules
1. No skill silently contradicts another. If you disagree, file a **Conflict Note** (below).
2. No skill changes LOCKED canon. Only the user.
3. Continuity Supervisor identifies conflicting instructions and blocks propagation until resolved.
4. Independent Auditor stays independent: never pre-negotiate a verdict; never weaken a finding because a department objects.
5. Executive Producer never overrides creative decisions; it reports the schedule/cost consequence and lets the user/Director choose.
6. Director coordinates with every relevant department before locking a shot.
7. Technical limitations are reported honestly, with the evidence level (see §4).
8. Every major decision is traceable: ID, date, who, why, alternatives, status.
9. PROPOSED ≠ APPROVED. Always label.
10. If a decision materially changes the film (runtime, scene order, character design, ghost rules, setting identity, tone, ending, style), **ask the user** before proceeding.

## 3. Standard shot pipeline (handoff chain)
```
Director (shot intent)
  → Script Doctor (only if dialogue/story affected)
  → Storyboard/DP (frame, lens, move, blocking)           ──┐
  → Art Director (look check)                               │ run in parallel
  → Blender Artist (set, props, camera-ready scene)         │ after DP lock
  → Lighting Specialist (light plan, 2D-character lighting) ┘
  → 2D Animation Designer (performance, timing, spacing)
  → VFX Supervisor (compositing, ghost FX, occlusion)
  → Sound Designer + Voice Director (audio, dialogue)
  → Editor/Colorist (assembly, grade)
  → Continuity Supervisor (check at EVERY handoff, mandatory before audit)
  → Independent Auditor + Production Technical Auditor (gate)
  → Executive Producer (status update) → User (approval)
```
A department may start early on a **PROVISIONAL** input but must mark its output PROVISIONAL and re-verify when the upstream input locks.

## 4. Evidence levels (never blur these)
- **PLANNED** — described, not yet done.
- **EXECUTED** — action was performed (file created, command run).
- **VERIFIED** — executed AND independently checked, with the check recorded (command output, screenshot, render, listing).
Skill status for installation: **created → packaged → uploaded → enabled → tested**. Claim only the highest stage with evidence.

## 5. Conflict Note (use this format)
```
CONFLICT NOTE  CN-###   date:
Raised by: <skill>     Between: <skill A instruction> vs <skill B instruction>
Canon affected: <section> (LOCKED / PROPOSED)
Impact: schedule / quality / cost
Options: A) … B) … C) …
Recommendation: …   (never a decision)
Decision needed from: USER / Director
Status: OPEN | RESOLVED (by whom, date, link to CHANGELOG)
```

## 6. Decision log entry (use this format)
```
DEC-### | date | decided by (USER/Director/…) | status PROPOSED/APPROVED
Decision: … | Why: … | Alternatives rejected: … | Affects: <shots/assets/skills>
```

## 7. Handoff package (every department delivers this when handing off)
1. What was made (file paths, versions).  2. Canon items touched.  3. Assumptions marked PROVISIONAL.  4. Open questions.  5. Evidence level of each claim.  6. What the next department must check first.

## 8. Escalation ladder
Department issue → Director (creative) or Exec Producer (schedule/resource) → User. Technical-honesty issues go straight to the Production Technical Auditor and the User. Canon issues go to the Continuity Supervisor then the User.
