#!/usr/bin/env python3
"""Renders the 15 SKILL.md files from skills_data.py. Run: python3 build_skills.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skills_data import SKILLS, COMMON_CANON, COMMON_AUTH, COMMON_ESC

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REF = "_shared/references/"

def bullets(xs): return "\n".join(f"- {x}" for x in xs)
def nums(xs): return "\n".join(f"{i}. {x}" for i, x in enumerate(xs, 1))

for s in SKILLS:
    refs = "\n".join(f"- `{REF}{r}`" if not r.startswith("T:") else f"- `_shared/templates/{r[2:]}`" for r in s["refs"])
    doc = f"""---
name: {s['name']}
description: "{s['description']}"
---

# {s['title']}

> Project: **PENGHUNI YANG TIDAK PERNAH PERGI** (Indonesian animated horror, ~13 min, hybrid: **3D world + genuine 2D character animation**).
> Skill package version 1.0.0. Shared files live in `_shared/` (in the project tree: `13_CLAUDE_SKILLS/_shared/`; inside an uploaded skill ZIP: bundled in this skill's folder). If a shared file is not reachable, say so and ask the user to provide it. Do not guess its contents.

## When to activate
{s['description_long']}

## 1. Role and mission
{s['role']}

## 2. Responsibilities
{bullets(s['resp'])}

## 3. Project-specific canon
{COMMON_CANON}

**Specific to this role**
{bullets(s['canon'])}

## 4. Workflow
{nums(s['workflow'])}

## 5. Required inputs
{bullets(s['inputs'])}
If a required input is missing: state what is missing, proceed only with clearly marked **PROVISIONAL** assumptions, or ask.

## 6. Required outputs
{bullets(s['outputs'])}
Every output states: version, date, status (**PROPOSED** or **APPROVED**), evidence level (**PLANNED / EXECUTED / VERIFIED**), and canon items touched.

## 7. Quality standards
{bullets(s['quality'])}

## 8. Error detection (check before every handoff)
{bullets(s['errors'])}

## 9. Coordination with other skills
{bullets(s['coord'])}

## 10. Authority limitations
{COMMON_AUTH}
{bullets(s['auth'])}

## 11. Escalation rules
{COMMON_ESC}
{bullets(s['esc'])}

## 12. References to read when needed
{refs}

## 13. Example task (for testing this skill)
> {s['sample']}

Expected: {s['sample_expect']}
"""
    d = os.path.join(ROOT, s["name"]); os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "SKILL.md"), "w", encoding="utf-8") as f: f.write(doc)
    print("wrote", s["name"], len(doc))
