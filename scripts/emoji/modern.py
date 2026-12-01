"""Twemoji -> emojis chakayen? « modernes » (volume doux, façon Apple / Android récents).
Formes d'origine intactes. Ce qui change :
  1. chaque aplat devient un dégradé vertical doux (plus clair en haut, plus foncé en bas) : du volume ;
  2. les visages jaunes : dégradé radial jaune -> ambre, bord plus soutenu, reflet brillant en haut ;
  3. les traits des visages : brun chaud foncé en dégradé (yeux, bouches, sourcils) ;
  4. gris et bleus « d'interface » rapprochés de la palette du site.
Usage : python3 modern.py <svg Twemoji> <sortie>
"""
import re, sys, pathlib, colorsys

SRC = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)

MAP = {
    "664500": "4A2A0C", "EE9547": "EF9645", "65471B": "4A2A0C",
    "292F33": "1E2430", "66757F": "5F6B78", "99AAB5": "9AA8B6", "CCD6DD": "D5DEE6", "E1E8ED": "E5EBF0", "F5F8FA": "F6F8FA",
    "3B88C3": "2F7FD0", "55ACEE": "5AAEF2", "4289C1": "3484D2", "5DADEC": "4FA9F2",
}
HEX = re.compile(r'(fill|stop-color|stroke)="#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})"')

def full(h):
    h = h.upper()
    return "".join(c * 2 for c in h) if len(h) == 3 else h

def adj(h, dl, ds=0.0):
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    l = max(0, min(1, l + dl)); s = max(0, min(1, s + ds))
    r, g, b = colorsys.hls_to_rgb(hh, l, s)
    return "%02X%02X%02X" % (round(r * 255), round(g * 255), round(b * 255))

FACE_DISKS = [
    '<circle fill="#FFCC4D" cx="18" cy="18" r="18"/>',
    '<path fill="#FFCC4D" d="M36 18c0 9.941-8.059 18-18 18S0 27.941 0 18 8.059 0 18 0s18 8.059 18 18"/>',
    '<path fill="#FFCC4D" d="M36 18c0 9.941-8.059 18-18 18-9.94 0-18-8.059-18-18C0 8.06 8.06 0 18 0c9.941 0 18 8.06 18 18"/>',
]
FACE = ('<circle fill="url(#cxFace)" cx="18" cy="18" r="18"/>'
        '<circle fill="url(#cxRim)" cx="18" cy="18" r="18"/>')
FACE_DEFS = ('<radialGradient id="cxFace" cx="0.42" cy="0.3" r="0.78">'
             '<stop offset="0" stop-color="#FFE97A"/><stop offset="0.45" stop-color="#FFD43B"/>'
             '<stop offset="0.82" stop-color="#FDBA22"/><stop offset="1" stop-color="#F29A12"/></radialGradient>'
             '<radialGradient id="cxRim" cx="0.5" cy="0.42" r="0.6">'
             '<stop offset="0.8" stop-color="#E07A00" stop-opacity="0"/><stop offset="1" stop-color="#D86F00" stop-opacity="0.35"/></radialGradient>'
             '<radialGradient id="cxShine" cx="0.5" cy="0.5" r="0.5">'
             '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>')
SHINE = '<ellipse fill="url(#cxShine)" cx="15" cy="7.2" rx="9.5" ry="5"/>'

def convert(svg):
    is_face = False
    for d in FACE_DISKS:
        if d in svg:
            svg = svg.replace(d, "@@FACE@@", 1); is_face = True; break
    used = {}
    def sub(m):
        attr, h = m.group(1), full(m.group(2))
        h = MAP.get(h, h)
        if attr != "fill":
            return f'{attr}="#{h}"'
        if h == "FFCC4D": used["__face"] = 1; return 'fill="url(#cxFace)"'
        if h in ("FFDC5D", "FFDB5E"): used["__hand"] = 1; return 'fill="url(#cxHand)"'
        gid = "cg" + h
        used[h] = gid
        return f'fill="url(#{gid})"'
    svg = HEX.sub(sub, svg)
    defs = []
    if "__hand" in used:
        defs.append('<linearGradient id="cxHand" x1="0.2" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#FFE97F"/><stop offset="0.55" stop-color="#FFD23F"/><stop offset="1" stop-color="#F6AE24"/></linearGradient>')
    face_used = used.pop("__face", None); used.pop("__hand", None)
    for h, gid in used.items():
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        top = adj(h, 0.10 if lum < 0.85 else 0.03, 0.04)
        bot = adj(h, -0.09 if lum > 0.15 else -0.03, 0.02)
        defs.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1">'
                    f'<stop offset="0" stop-color="#{top}"/><stop offset="0.5" stop-color="#{h}"/><stop offset="1" stop-color="#{bot}"/></linearGradient>')
    if is_face or face_used:
        defs.append(FACE_DEFS)
    if is_face:
        svg = svg.replace("@@FACE@@", FACE)
        svg = svg.replace("</svg>", SHINE + "</svg>")
    svg = re.sub(r"(<svg[^>]*>)", lambda m: m.group(1) + "<defs>" + "".join(defs) + "</defs>", svg, count=1)
    return svg

n = 0
for f in sorted(SRC.glob("*.svg")):
    (OUT / f.name).write_text(convert(f.read_text(encoding="utf-8")), encoding="utf-8"); n += 1
print(n)
