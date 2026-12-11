#!/usr/bin/env python3
"""Test A (structure) and Test B (canon consistency) for the skills package. Usage: python3 validate.py [project_root]"""
import os, re, sys, glob
HERE = os.path.dirname(os.path.abspath(__file__))
SK = os.path.abspath(os.path.join(HERE, ".."))
PROJ = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.abspath(os.path.join(SK, ".."))

SKILLS = ["film-executive-producer","cinematic-film-director","screenwriter-script-doctor","indonesian-horror-art-director","2d-character-animation-designer","blender-environment-artist","cinematic-storyboard-dp","horror-sound-designer","film-editor-colorist","independent-film-auditor","cinematic-lighting-specialist","horror-vfx-supervisor","voice-acting-director","film-continuity-supervisor","production-technical-auditor"]
REFS = ["project-canon","human-anatomy-and-motion","hybrid-2d-3d-integration","cinematic-camera-language","horror-direction-and-pacing","suspense-and-tension","blender-production-pipeline","cinematic-lighting","horror-audio-design","editing-and-color-grading","quality-control","file-and-versioning-rules"]
TEMPL = ["shot-list","storyboard","animation-test","character-model-sheet","environment-design","audio-cue-sheet","continuity-log","vfx-breakdown","lighting-breakdown","qc-report","production-report"]
ROOT = ["MASTER_DIRECTIVE.md","PROJECT_BIBLE.md","CHARACTER_BIBLE.md","ENVIRONMENT_BIBLE.md","PRODUCTION_STATUS.md","CHANGELOG.md","QC_REPORT.md"]
TOP = ["00_PROJECT_CONTROL","01_SCRIPT_AND_STORY","02_CHARACTER_DESIGN","03_ENVIRONMENT_DESIGN","04_PROPS_AND_ASSETS","05_VISUAL_DEVELOPMENT","06_STORYBOARD_AND_SHOTS","07_BLENDER","08_ANIMATION_AND_VFX","09_AUDIO","10_EDITING","11_FINAL_DELIVERY","12_QC_AND_AUDIT","13_CLAUDE_SKILLS","14_DOCUMENTATION"]
SECTIONS = ["When to activate","1. Role and mission","2. Responsibilities","3. Project-specific canon","4. Workflow","5. Required inputs","6. Required outputs","7. Quality standards","8. Error detection","9. Coordination with other skills","10. Authority limitations","11. Escalation rules"]

fails, warns, passes = [], [], 0
def ok(c, msg):
    global passes
    if c: passes += 1
    else: fails.append(msg)

# ---------- Test A ----------
for d in TOP: ok(os.path.isdir(os.path.join(PROJ, d)), f"missing top folder {d}")
for r in ROOT: ok(os.path.isfile(os.path.join(PROJ, r)) and os.path.getsize(os.path.join(PROJ, r)) > 200, f"missing/empty root doc {r}")
names = []
for s in SKILLS:
    p = os.path.join(SK, s, "SKILL.md")
    ok(os.path.isfile(p), f"{s}: SKILL.md missing")
    if not os.path.isfile(p): continue
    t = open(p, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
    ok(bool(m), f"{s}: no YAML frontmatter"); 
    if not m: continue
    fm = {}
    for line in m.group(1).split("\n"):
        mm = re.match(r"^([a-z_]+): (.*)$", line)
        if mm: fm[mm.group(1)] = mm.group(2).strip().strip('"')
        else: fails.append(f"{s}: frontmatter line not simple key: value -> {line[:50]!r}")
    try:
        import yaml; y = yaml.safe_load(m.group(1)); ok(isinstance(y, dict) and y.get("name") == s and isinstance(y.get("description"), str), f"{s}: PyYAML parse/name mismatch")
    except ImportError: warns.append("PyYAML not installed; used simple parser only")
    n, desc = fm.get("name", ""), fm.get("description", "")
    names.append(n)
    ok(n == s, f"{s}: name != folder"); ok(re.fullmatch(r"[a-z0-9-]{1,64}", n) is not None, f"{s}: bad name chars/length")
    ok("claude" not in n and "anthropic" not in n, f"{s}: reserved word in name")
    ok(0 < len(desc) <= 200, f"{s}: description length {len(desc)} (limit 200)")
    ok(not re.search(r"[<>]", desc), f"{s}: angle brackets in description")
    ok(len(desc) > 60, f"{s}: description too thin")
    for sec in SECTIONS: ok(f"## {sec}" in t, f"{s}: missing section '{sec}'")
    ok(t.count("\n") < 500, f"{s}: >= 500 lines")
    ok(len(t) > 5000, f"{s}: suspiciously short ({len(t)} chars)")
    for ref in re.findall(r"`_shared/(references|templates)/([^`]+)`", t):
        ok(os.path.isfile(os.path.join(SK, "_shared", ref[0], ref[1])), f"{s}: dangling ref {ref}")
ok(len(set(names)) == 15, "skill names not unique / not 15")
for r in REFS:
    p = os.path.join(SK, "_shared/references", r + ".md"); ok(os.path.isfile(p) and os.path.getsize(p) > 2500, f"reference {r} missing or thin")
for t_ in TEMPL:
    p = os.path.join(SK, "_shared/templates", t_ + "-template.md"); ok(os.path.isfile(p) and os.path.getsize(p) > 500, f"template {t_} missing or thin")
ok(os.path.isfile(os.path.join(SK, "_shared/references/team-coordination-protocol.md")), "coordination protocol missing")
bad = re.compile(r"\b(TODO|FIXME|lorem ipsum|XXX|\[insert)", re.I)
for f in glob.glob(SK + "/**/*.md", recursive=True):
    for i, l in enumerate(open(f, encoding="utf-8"), 1):
        if bad.search(l): fails.append(f"placeholder text {os.path.relpath(f, SK)}:{i}")

# ---------- Test B ----------
NEG = re.compile(r"\b(not|never|reject|rejected|forbidden|auto-?fail|auto-?reject|avoid|no|without|rather|don'?t|do not|must not|cannot|fail|ban|wrong|symptom|violat|drift|clich|incompatible|mustn't|instead|unlike|isn'?t|neither|nor|forbid|look|looks|feel|sliding|stiff)\b", re.I)
checks = {
 "papercut/cutout/cardboard/sticker/puppet": re.compile(r"papercut|cut-?out|cardboard|sticker|flat puppet|rigged flat", re.I),
 "static image/sliding": re.compile(r"static image|image slid|sliding image|sliding feet|sliding/floating", re.I),
 "fully-2D world / 3D-character": re.compile(r"fully 2D world|3D characters? (are|is|must|should)|fully 3D char", re.I),
 "gothic/victorian/western haunted": re.compile(r"gothic|victorian|western haunted|castle", re.I),
 "wrong time motif": re.compile(r"(?<![0-9.])(1:23|01:23|1\.23)(?![0-9])"),
 "real security org": re.compile(r"\b(police|polisi|satpam|brimob|tni|army|SWAT)\b", re.I),
}
review = []
files = [f for f in glob.glob(SK + "/**/*.md", recursive=True) if "/tools/" not in f]
files += [os.path.join(PROJ, r) for r in ROOT if r != "MASTER_DIRECTIVE.md"]
for f in files:
    rel = os.path.relpath(f, PROJ)
    for i, l in enumerate(open(f, encoding="utf-8"), 1):
        for k, rx in checks.items():
            if rx.search(l) and not NEG.search(l):
                (fails if k in ("wrong time motif", "real security org") else review).append(f"[{k}] {rel}:{i}: {l.strip()[:140]}")
        if re.search(r"\bdress\b", l, re.I):
            colors = re.findall(r"\b(scarlet|maroon|crimson|bright red|white|black|blue|green|yellow|pink|purple|orange)\b", l, re.I)
            if "ghost" in l.lower() and colors and not NEG.search(l): review.append(f"[ghost dress color] {rel}:{i}: {l.strip()[:140]}")
# identity facts must be present
canon = open(os.path.join(SK, "_shared/references/project-canon.md"), encoding="utf-8").read()
for must in ["24–26", "~55", "charcoal-gray", "dark-gray work jacket", "dark aged red dress", "01.23", "Jangan buka kamar paling ujung di lantai dua.", "7–10 seconds" if False else "7–10 s"]:
    ok(must in canon, f"canon missing fact: {must}")
# every skill carries the common canon (line count of the 9-scene/01.23 markers)
for s in SKILLS:
    t = open(os.path.join(SK, s, "SKILL.md"), encoding="utf-8").read()
    for must in ["dark aged red", "01.23", "Jangan buka kamar paling ujung di lantai dua.", "genuine 2D", "colonial"]:
        ok(must in t, f"{s}: canon marker missing: {must}")
    if s == "2d-character-animation-designer": ok("Auto-reject" in t and "papercut" in t, f"{s}: missing rejection of papercut")

print(f"PASS checks: {passes}\nFAIL: {len(fails)}\nREVIEW (negative-context not detected; manual read): {len(review)}\nWARN: {sorted(set(warns))}")
for x in fails: print("  FAIL", x)
for x in review: print("  REVIEW", x)
sys.exit(1 if fails else 0)
