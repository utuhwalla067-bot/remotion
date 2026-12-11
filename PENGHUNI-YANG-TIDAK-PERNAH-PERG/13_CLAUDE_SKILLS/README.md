# PENGHUNI CLAUDE FILM PRODUCTION SKILLS — v1.0.0

An interconnected set of **15 Claude Custom Skills** plus a shared knowledge base for the animated horror film **PENGHUNI YANG TIDAK PERNAH PERGI** (Indonesian, ~13 min, hybrid: fully 3D world in Blender + genuine 2D character animation).

## What is in this package
| Path | Content |
|---|---|
| `film-executive-producer/ … production-technical-auditor/` | the 15 skills, one folder each with `SKILL.md` |
| `_shared/references/` | 12 required references + `team-coordination-protocol.md` |
| `_shared/templates/` | 11 ready-to-use templates |
| `individual_skill_zips/` | 15 upload-ready ZIPs (one per skill, shared library bundled inside) — only in the master ZIP |
| `tools/` | `skills_data.py` (source of the skills), `build_skills.py`, `validate.py`, `package.py` |
| `SKILL_INVENTORY.md` | list of skills with status per lifecycle stage |
| `INSTALL_AND_TESTING.md` | Claude Desktop installation + how to test |

## Honest status (read this first)
| Stage | Status |
|---|---|
| Skill files **created** | ✅ done and script-validated |
| Skill files **packaged** | ✅ ZIPs built and re-opened for verification |
| Skills **uploaded** to Claude | ❌ not done — only you can do it in your Claude account |
| Skills **enabled** | ❌ not done |
| Skills **tested inside Claude** | ❌ not done — see `INSTALL_AND_TESTING.md` |
No activation is claimed. The package was built in a cloud Linux session, not on your Windows 11 PC, and nothing here has touched your Blender or Resolve.

## Rules baked into every skill (summary of canon)
3D world + genuine 2D characters (never papercut/cutout/sticker/sliding) · human anatomy & weight · Indonesian colonial house (not Gothic/Victorian; no region assigned) · Nara / Senior Worker / Ghost with a **dark aged red dress** · nine scenes in order · exact warning line · Scene 7 false departure + 7–10 s music gap · motif **01.23** · Windows 11, Blender, Resolve **Free** · project-folder-only access · USER has final authority.

## How the team works
See `_shared/references/team-coordination-protocol.md` (authority ladder, 10 rules, handoff chain, evidence levels PLANNED/EXECUTED/VERIFIED, Conflict Note and Decision Log formats).

## Rebuilding
```bash
python3 tools/build_skills.py   # regenerate SKILL.md files from skills_data.py
python3 tools/validate.py       # structure + canon checks
python3 tools/package.py        # build ZIPs
```
Edit skills in `tools/skills_data.py` (or edit SKILL.md directly, but then re-running build will overwrite your edits — pick one source of truth).
