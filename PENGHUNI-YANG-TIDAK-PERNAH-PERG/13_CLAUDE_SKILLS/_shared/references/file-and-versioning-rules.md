# FILE AND VERSIONING RULES

## 1. Folder map (project root `PENGHUNI-YANG-TIDAK-PERNAH-PERG/`)
00_PROJECT_CONTROL (schedule, decisions, status, change proposals) · 01_SCRIPT_AND_STORY · 02_CHARACTER_DESIGN · 03_ENVIRONMENT_DESIGN · 04_PROPS_AND_ASSETS · 05_VISUAL_DEVELOPMENT · 06_STORYBOARD_AND_SHOTS · 07_BLENDER · 08_ANIMATION_AND_VFX · 09_AUDIO · 10_EDITING · 11_FINAL_DELIVERY · 12_QC_AND_AUDIT · 13_CLAUDE_SKILLS · 14_DOCUMENTATION.
Root documents: MASTER_DIRECTIVE.md, PROJECT_BIBLE.md, CHARACTER_BIBLE.md, ENVIRONMENT_BIBLE.md, PRODUCTION_STATUS.md, CHANGELOG.md, QC_REPORT.md.
> Root folder name is exactly as the user wrote it (`...-PERG`); if the user meant `...-PERGI`, ask before renaming.

## 2. Naming
`<TYPE>_<Subject>_<Detail>_v###.<ext>` — ASCII, no spaces, underscores, zero-padded versions. Examples: `CHR_Nara_ModelSheet_v003.png`, `SC07_SH012_anim_Nara_hide_v002.blend`, `AUD_SC07_ghostvoice_v001.wav`.
Shots: `SC##_SH###`. Frames: `SC07_SH012_####.exr`.
Dates `YYYYMMDD`. Never "final", "final2". Use `_APPROVED` marker in the log, not the filename (or a copy under 11_FINAL_DELIVERY).

## 3. Versioning
- Never overwrite an approved file; save a new version. Keep `_archive/` folders per department.
- Each version has a one-line entry in CHANGELOG.md (date, file, change, by whom/which skill, status PROPOSED/APPROVED).
- Approved = user said so explicitly; record the date and the sentence.

## 4. Preserve existing files (STAGE 1 rule)
Before creating anything: list the existing directory. If a file exists, **don't overwrite**. Options: create `<name>.proposed.md` beside it, or append a clearly marked section after user approval. Record the integration plan in `00_PROJECT_CONTROL/INTEGRATION_PLAN.md`.

## 5. Source vs generated
Source (editable) kept; generated renders go to `renders/` and may be deleted/rebuilt. Don't commit huge binaries to Git without LFS; keep a backup (3-2-1: 3 copies, 2 media, 1 off-site).

## 6. Licensing & provenance
`04_PROPS_AND_ASSETS/ASSET_LICENSES.md`: asset, source URL, license, date, allowed use. AI-generated or third-party reference images are reference-only unless cleared by the user. Brand marks removed from props.

## 7. Safety & access
Limit any tool/MCP/filesystem access to the project folder only. Never request the entire `C:\`. Scripts run only after user approval, on copies. No secrets/API keys inside project files.

## 8. Skill package versions
`13_CLAUDE_SKILLS/` has semantic versions (`SKILL_INVENTORY.md`). Changing a skill → bump the version → log in CHANGELOG.md → re-test.
