# PROJECT CANON — PENGHUNI YANG TIDAK PERNAH PERGI

Status legend used across the whole package:
- **LOCKED** = user-approved canon. No skill may change it. Only the user can.
- **PROPOSED** = a skill's suggestion. Not canon until the user says so explicitly.
- **APPROVED** = proposed item the user explicitly approved (log it in CHANGELOG.md).
- The latest explicitly approved user decision supersedes older conflicting ones.

## 1. Film identity (LOCKED)
| Item | Value |
|---|---|
| Title | PENGHUNI YANG TIDAK PERNAH PERGI |
| Genre | Supernatural horror, psychological horror, suspense, survival horror |
| Language | Indonesian (dialogue, on-screen text, subtitles) |
| Runtime | ~13:00. May be extended **only if needed for quality AND the user approves the specific new length** |
| Quality bar | High-end cinematic animation, international professional standard |
| Time motif | **01.23** (always written with a dot, never "1:23" or "01:23") |

## 2. Visual style (LOCKED) — hybrid 2D + 3D
- **World = fully 3D** (Blender): environments, architecture, furniture, props, lighting, spatial layout.
- **Characters and selected objects = genuine 2D animation** (true frame-by-frame or expressive 2D drawing animation).
- **Forbidden looks:** papercut, cardboard cutout, flat puppet/rig-of-flat-parts, sticker on a 3D background, static image dragged across the scene, image sliding along the floor.
- **Forbidden misreadings:** "fully 2D world" and "fully 3D characters" are both wrong. 3D characters are not required and not allowed as the main character approach (a 3D *guide/proxy* used invisibly for perspective, scale, and shadow casting is allowed; it must never be what the audience sees as the character unless the user approves).
- 2D characters do **not** inherit 3D light or shadow automatically. Integration must be built and tested (see `hybrid-2d-3d-integration.md`).

## 3. Human movement (LOCKED)
Humans move like real humans (anatomy, weight, balance, breathing, eye movement, anticipation, follow-through). Fear changes Nara's movement. **The Ghost may deliberately break human movement rules**, but only in directed, consistent, documented ways (see `human-anatomy-and-motion.md` §9).

## 4. Setting (LOCKED)
Old **Indonesian colonial-style house with Indonesian interior character.**
Not allowed: European Gothic castle, Victorian mansion, generic Western haunted house.
Do **not** assign a province, ethnic group, or specific regional culture without user approval. Until approved, use only generically Indonesian-colonial cues: encaustic/tegel tile floors, high ceilings with ventilation, teak/jati wood, louvered shutters, ceiling fans, deep verandas, whitewashed walls with tropical wear, mosquito-net beds, wall clocks, framed photos.

## 5. Characters (LOCKED)
**NARA** — Indonesian man, ~24–26, medium-brown skin, short slightly messy black hair, original **charcoal-gray work uniform**, flashlight, radio. Uniform imitates **no real security organization** (no real logos, badges, patches, rank, name text like "SECURITY" lettering copied from real brands).

**SENIOR WORKER** — Indonesian man, ~55, short black hair mixed with gray, thin moustache, medium-brown skin, somewhat stocky, **dark-gray work jacket**, no real institutional insignia.

**THE GHOST** — supernatural female presence. Pale face, long wet black hair, dark sunken eyes, thin body, long fingers, **dark aged red dress**. The dark aged red dress is a permanent identifier unless the user explicitly changes it. Not bright/clean/fashion red: dark, faded, stained, aged.

Not yet defined by canon (always **PROPOSED** until approved): Ghost's backstory, names of the Senior Worker, the identity/ethnicity/region, the family in the house, exact house address/city, year/era of present day.

## 6. Story — nine scenes (LOCKED)
1. Nara arrives and receives a warning.
2. Patrol and CCTV anomalies.
3. Strange sounds from the second floor.
4. The **01.23** incident; the Ghost appears in the security room.
5. The mystery of the forbidden room.
6. The Ghost hunts Nara.
7. Nara hides beneath a bed. The Ghost **pretends to leave although it knows Nara is hiding**, then reveals an extremely wide, disturbing smile very close to Nara.
8. Morning aftermath.
9. The Ghost has followed Nara home.

**Warning line (exact):** "Jangan buka kamar paling ujung di lantai dua."
**Scene 7 rules:** the false departure must be preserved; music/score disappears for **~7–10 seconds** before the jumpscare.
**Motif:** 01.23 recurs (clock, CCTV timestamp, radio, phone, dialogue).

## 7. Production environment (LOCKED)
Windows 11 · Blender installed · DaVinci Resolve **Free** · Figma not used · files local · only the film project folder may be exposed to any tool (never all of `C:\`). No assumed paid features or unverified MCP servers.

## 8. Reference illustration register (from MASTER_DIRECTIVE, 19 images)
Copies live in `05_VISUAL_DEVELOPMENT/directive_references/`. These are **mood/reference material, not canon**; the rulings below are **PROPOSED** and need user confirmation.

| # | Image | Ruling | Reason / how to use |
|---|---|---|---|
| 01 | Young man turnaround, black bomber jacket | USE PARTIALLY | Good turnaround layout, proportions, messy hair. Costume is wrong → must become charcoal-gray work uniform; remove chain and bomber styling. Face is anime-glam: push toward realistic Indonesian features. |
| 02 | Framed sepia family photo | USE PARTIALLY | Good prop/frame/ornate wood. Subjects look European → people in any in-film photo need approved identity. |
| 03 | Tactical flashlight | USE | Nara's flashlight form. Remove brand marks. |
| 04 | Handheld two-way radio | USE PARTIALLY | Radio form/antenna/knobs. **Remove "MOTOROLA" and model text** (real brand). |
| 05 | Senior worker turnaround (brown suit, glasses) | USE PARTIALLY | Face/moustache/age/layout ok. Costume wrong (canon = dark-gray work jacket); glasses not in canon; body is slim → make stockier. |
| 06 | Ghost close-up, wide teeth smile, hallway | USE FOR SCENE 7 MOOD | Proximity and smile scale. Teeth too monstrous/fanged; canon: *extremely wide, disturbing smile*, human-wrong not creature-wrong. |
| 07 | Real CCTV room in a house, monitor wall | USE | Security-room layout truth. Strip real identifiers (calendar, people). |
| 08 | Guard with "SECURITY" jacket facing CCTV ghost | USE COMPOSITION ONLY | Ghost-in-monitor idea. Reject the "SECURITY" jacket text. |
| 09 | Red-washed screaming ghost | USE COLOR ONLY | 01.23 red-light mood. Rendering is noisy/photoreal, not hybrid style. |
| 10 | Man with flashlight, ghost in framed portrait | USE COMPOSITION ONLY | Portrait-ghost staging. Face is Western. |
| 11 | Carved-wood canopy bed, mosquito net, red batik | USE (generic) | Scene 7 bed/under-bed space. Do not lock to Javanese/Balinese without approval. |
| 12 | Ghost in dark red dress, long hair, blue night | USE | Silhouette and hair. Dress is too saturated/clean → darker, aged, stained. |
| 13 | Indonesian living room, carved furniture, staircase | USE | Interior character; staircase to second floor. |
| 14 | Gothic mansion exterior | **REJECT** | European Gothic/Victorian. Violates canon. |
| 15 | Colonial hall, white columns, tegel floor, ceiling fans | USE (primary) | Best match to canon architecture. |
| 16 | Phone screenshot of dim corridor with candles | USE LOW | Corridor depth only; low-res; candle-lit is Western-gothic. |
| 17 | Arched stone corridor, silhouette at far end | USE COMPOSITION ONLY | End-of-corridor silhouette. Architecture is European → reject arches. |
| 18 | Gothic chandelier hall | **REJECT** | European Gothic. |
| 19 | Ornamental tiled hall with green fretwork | USE PARTIALLY | Tile/wood furniture. Fretwork implies a specific cultural identity (needs approval) → do not adopt as-is. |

## 9. Canon change procedure
1. Anyone may raise a **Change Proposal** (see `team-coordination-protocol.md`).
2. Continuity Supervisor logs it as PROPOSED and lists everything it would affect.
3. Film Director + affected departments comment.
4. **User decides.** Approved → CHANGELOG.md entry with date, old value, new value, who proposed, impact.
5. Continuity Supervisor propagates and re-verifies.
