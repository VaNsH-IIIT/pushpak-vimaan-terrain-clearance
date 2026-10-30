#!/usr/bin/env python3
"""Build self-contained exploded-view pages: template + lib + page script (+ wedge STL as base64)."""
import base64, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'src')
PAGES = [  # file, nav text, <title>
    ('frame', 'Frame', 'Frame Exploded View'),
    ('motor-arm', 'Motor arm', 'Motor Arm Exploded View'),
    ('flight-controller', 'Flight controller', 'Flight Controller Exploded View'),
    ('pi-deck', 'Pi 5 deck', 'Pi 5 Deck Exploded View'),
    ('camera-mount', 'Camera mount', 'Camera Mount Exploded View'),
    ('underside', 'Underside', 'Underside Exploded View'),
    ('whole-drone', 'Whole drone', 'Whole Drone Exploded View'),
]
def build(out_dir, doctype):
    tpl = open(os.path.join(SRC, 'template.html')).read(); lib = open(os.path.join(SRC, 'lib.js')).read()
    stl = base64.b64encode(open(os.path.join(SRC, 'camera_mount_arducam_ov9281_2x40mm.stl'), 'rb').read()).decode()
    os.makedirs(out_dir, exist_ok=True); built = []
    for i, (f, text, title) in enumerate(PAGES):
        src = os.path.join(SRC, 'pages', f + '.js')
        if not os.path.exists(src): continue
        page = open(src).read()
        nav = [{'href': 'index.html', 'text': 'All guides'}]
        if i > 0: nav.append({'href': PAGES[i-1][0] + '.html', 'text': '◀ ' + PAGES[i-1][1]})
        if i < len(PAGES) - 1: nav.append({'href': PAGES[i+1][0] + '.html', 'text': PAGES[i+1][1] + ' ▶'})
        pre = f'globalThis.NAV = {json.dumps(nav)};\n'
        if 'WEDGE_STL' in page: pre += f'const WEDGE_STL = "{stl}";\n'
        html = (tpl.replace('{{DOCTYPE}}', doctype).replace('{{TITLE}}', title)
                   .replace('{{LIB}}', lib).replace('{{PAGE}}', pre + page))
        open(os.path.join(out_dir, f + '.html'), 'w').write(html); built.append(f)
    return built
if __name__ == '__main__':
    # every page except the artifact's main page carries its own doctype + metas
    full = '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    out = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HERE, 'dist')
    built = build(out, full)
    idx = open(os.path.join(SRC, 'index.html')).read().replace('READY_LIST', json.dumps(built))
    if len(sys.argv) > 1: open(os.path.join(out, 'index.html'), 'w').write(full + idx)   # repo: standalone page
    else:
        open(os.path.join(out, 'index.html'), 'w').write(idx)                         # artifact main page (no doctype)
    print(built)
