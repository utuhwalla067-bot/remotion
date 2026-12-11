#!/usr/bin/env python3
"""Builds per-skill upload ZIPs (shared library bundled) + the master ZIP, then re-opens them to verify."""
import os, sys, zipfile, hashlib, shutil, re
HERE = os.path.dirname(os.path.abspath(__file__)); SK = os.path.abspath(os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from skills_data import SKILLS
DIST = os.path.join(SK, "dist"); IND = os.path.join(DIST, "individual_skill_zips")
MASTER_NAME = "PENGHUNI_CLAUDE_FILM_PRODUCTION_SKILLS"
shutil.rmtree(DIST, ignore_errors=True); os.makedirs(IND)
FIXED = (2026, 12, 11, 0, 0, 0)
def add(z, src, arc):
    zi = zipfile.ZipInfo(arc, FIXED); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
    z.writestr(zi, open(src, "rb").read())
def walk(base):
    for r, ds, fs in os.walk(base):
        ds[:] = sorted(d for d in ds if d not in ("dist", "__pycache__"))
        for f in sorted(fs):
            if f.endswith(".pyc"): continue
            p = os.path.join(r, f); yield p, os.path.relpath(p, base)

# inventory
inv = ["# SKILL INVENTORY (v1.0.0)\n", "Lifecycle: created → packaged → uploaded → enabled → tested. Only the first two are done (see README).\n",
       "| # | Skill (folder = name) | Role | Description (frontmatter) | Lines | created | packaged | uploaded | enabled | tested |", "|---|---|---|---|---|---|---|---|---|---|"]
for i, s in enumerate(SKILLS, 1):
    n = open(os.path.join(SK, s["name"], "SKILL.md"), encoding="utf-8").read().count("\n")
    inv.append(f"| {i:02d} | `{s['name']}` | {s['title']} | {s['description']} | {n} | ✅ | ✅ | ❌ | ❌ | ❌ |")
inv += ["", "## Shared library", "References: " + ", ".join(sorted(f[:-3] for f in os.listdir(os.path.join(SK, "_shared/references")))),
        "", "Templates: " + ", ".join(sorted(f[:-3] for f in os.listdir(os.path.join(SK, "_shared/templates"))))]
open(os.path.join(SK, "SKILL_INVENTORY.md"), "w", encoding="utf-8").write("\n".join(inv) + "\n")

# individual zips (folder at top level, _shared bundled inside)
for s in SKILLS:
    out = os.path.join(IND, s["name"] + ".zip")
    with zipfile.ZipFile(out, "w") as z:
        add(z, os.path.join(SK, s["name"], "SKILL.md"), f"{s['name']}/SKILL.md")
        for p, rel in walk(os.path.join(SK, "_shared")): add(z, p, f"{s['name']}/_shared/{rel}")

# master zip
master = os.path.join(DIST, MASTER_NAME + ".zip")
with zipfile.ZipFile(master, "w") as z:
    for p, rel in walk(SK): add(z, p, f"{MASTER_NAME}/{rel}")
    for f in sorted(os.listdir(IND)): add(z, os.path.join(IND, f), f"{MASTER_NAME}/individual_skill_zips/{f}")

# verify by re-opening
bad = []
for f in sorted(os.listdir(IND)):
    z = zipfile.ZipFile(os.path.join(IND, f)); assert z.testzip() is None
    nm = f[:-4]; names = z.namelist()
    if not all(n.startswith(nm + "/") for n in names): bad.append(f"{f}: top-level folder wrong")
    if f"{nm}/SKILL.md" not in names: bad.append(f"{f}: no SKILL.md")
    if f"{nm}/_shared/references/project-canon.md" not in names: bad.append(f"{f}: shared canon missing")
    if sum(1 for n in names if "/_shared/templates/" in n) != 11: bad.append(f"{f}: template count")
    if sum(1 for n in names if "/_shared/references/" in n) != 13: bad.append(f"{f}: reference count")
z = zipfile.ZipFile(master); assert z.testzip() is None; names = z.namelist()
for s in SKILLS:
    for need in (f"{s['name']}/SKILL.md", f"individual_skill_zips/{s['name']}.zip"):
        if f"{MASTER_NAME}/{need}" not in names: bad.append(f"master missing {need}")
for need in ("README.md", "SKILL_INVENTORY.md", "INSTALL_AND_TESTING.md"):
    if f"{MASTER_NAME}/{need}" not in names: bad.append(f"master missing {need}")
sha = hashlib.sha256(open(master, "rb").read()).hexdigest()
print("master:", master, os.path.getsize(master), "bytes; entries:", len(names), "\nsha256:", sha)
print("individual zips:", len(os.listdir(IND)))
print("VERIFY PROBLEMS:", bad if bad else "none")
sys.exit(1 if bad else 0)
