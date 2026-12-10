#!/usr/bin/env python3
"""Builds reference/outputs/Home_Postpaid_Activation_Flow_Variations.xlsx with the journey-flow-variation skill (.claude/skills/journey-flow-variation).

The Home Postpaid Activation adapter lives with the skill's examples; this script only runs the skill's evaluator and sheet builder on it. Regenerate with:

    python3 reference/scripts/build_home_activation_flow_sheet.py
"""
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SKILL = ROOT / '.claude' / 'skills' / 'journey-flow-variation'
OUT = ROOT / 'reference' / 'outputs' / 'Home_Postpaid_Activation_Flow_Variations.xlsx'

with tempfile.TemporaryDirectory() as tmp:
    flow = Path(tmp) / 'flow.json'
    ev = subprocess.run(['node', str(SKILL / 'scripts' / 'evaluate_flow_variations.mjs'), str(SKILL / 'examples' / 'home-postpaid-activation.adapter.mjs')], cwd=ROOT, capture_output=True, text=True)
    if ev.returncode != 0:
        sys.exit(f'evaluate_flow_variations.mjs failed:\n{ev.stderr[-2000:]}')
    flow.write_text(ev.stdout[ev.stdout.index('{'):])
    out = subprocess.run([sys.executable, str(SKILL / 'scripts' / 'build_flow_variations_sheet.py'), str(flow), str(OUT), '--sheet', 'Home Postpaid Activation'], cwd=ROOT, capture_output=True, text=True)
    if out.returncode != 0:
        sys.exit(f'build_flow_variations_sheet.py failed:\n{out.stderr[-2000:]}')
    print(out.stdout.strip().replace(str(OUT), str(OUT.relative_to(ROOT))))
