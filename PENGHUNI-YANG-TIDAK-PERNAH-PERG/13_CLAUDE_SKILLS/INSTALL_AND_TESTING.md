# INSTALLATION (Claude Desktop) AND TESTING

> Source checked: Anthropic's "How to create custom skills" support article. Menu names change between app versions: if a label differs, search the app for "Skills". Items marked (verify) were not confirmable from official documentation.

## A. Requirements (verify)
- A Claude plan that supports Custom Skills (verify in your account).
- "Code execution and file creation" / Skills capability turned on in Settings (verify).
- Windows 11, Claude Desktop updated to the current version.

## B. Constraints that shaped this package
- Upload format: a **ZIP whose top level is the skill folder**, containing `SKILL.md` (a SKILL.md at the ZIP root is not recognised).
- `name`: lowercase letters/numbers/hyphens, max 64 chars, must match the folder name.
- `description`: **max 200 characters** for web/desktop upload (that is why frontmatter descriptions are short; the long "when to activate" text is inside each SKILL.md).
- A skill is uploaded **individually**; one skill cannot read files from a sibling skill's folder. Therefore each upload ZIP **bundles its own copy of `_shared/`**.

## C. Install (one skill at a time)
1. Copy `PENGHUNI_CLAUDE_FILM_PRODUCTION_SKILLS.zip` to your PC and extract it.
2. Open **Claude Desktop → Settings → Capabilities → Skills** (verify path) → **Upload skill**.
3. Choose one file from `individual_skill_zips/` (e.g. `film-executive-producer.zip`). Repeat for all 15.
4. Toggle each skill **on**. Start a new chat after enabling.
5. Do **not** upload the master ZIP as a skill; it is an archive.

## D. Testing (do this and record results in `12_QC_AND_AUDIT/`)
For each skill, in a fresh chat, send its "Example task" (section 13 of its SKILL.md). Check:
| # | Check | Pass if |
|---|---|---|
| 1 | Triggered | Claude names/uses the skill (look for the skill indicator) without you saying its name |
| 2 | Canon | answer respects hybrid 2D+3D, Indonesian colonial, dark aged red dress, 01.23 |
| 3 | Honesty | labels PROPOSED/APPROVED and PLANNED/EXECUTED/VERIFIED |
| 4 | Shared files | it can read/quote `_shared/references/project-canon.md` (if not, the bundle is not reachable: report) |
| 5 | Specificity | output has concrete numbers/steps/files, not generic advice |
Then run the **chain test**: ask the director for a new shot, then pass the output to the DP, Blender artist, animation designer, lighting, VFX, sound, editor, continuity, auditor in turn (see `docs/SKILL_INTERACTION_SIMULATION.md` for the scripted shot).
Record each skill as: created → packaged → uploaded → enabled → tested, with the date and evidence (screenshot).

## E. Project folder access (Windows)
Give Claude Desktop access only to `PENGHUNI-YANG-TIDAK-PERNAH-PERG\`, never `C:\`. If you use a Filesystem connector/MCP, configure the single allowed directory to that folder.

## F. Blender MCP (rust-blender-mcp) — optional, UNVERIFIED
You pasted: `npm install -g @el4cteo/rust-blender-mcp`, `rust-blender-mcp install`, `claude mcp add --scope user blender -- rust-blender-mcp`.
These must run **on your PC**. Before running: check the publisher/source repository, what the Blender add-on can execute, and that it listens locally only. `--scope user` enables it for all projects; prefer `--scope project`. Test on a **copy** of a .blend. Ask the *production-technical-auditor* skill to review it. Until verified, status = PLANNED.
