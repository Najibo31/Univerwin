"""Nos emojis DZ, version moderne (volume, dégradés), d'après les images de référence.
Visages dessinés ici ; mains, objets et accessoires repris du set modernisé (out_m) pour rester cohérents.
Cadre 36×36, fond transparent, rien ne dépasse."""
import re, pathlib, sys, math
M = pathlib.Path(sys.argv[1]); OUT = pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
_n = [0]

def uid(p="u"):
    _n[0] += 1
    return f"{p}{_n[0]}"

def inner(code):
    s = (M / f"{code}.svg").read_text()
    m = re.match(r"^<svg[^>]*>(?:<defs>(.*?)</defs>)?(.*)</svg>$", s, re.S)
    defs, body = m.group(1) or "", m.group(2)
    p = uid("x") + "_"
    defs = re.sub(r'id="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', defs)
    body = re.sub(r'id="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', body)
    body = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', body)
    return f"<defs>{defs}</defs>{body}"

def part(code, s=1.0, x=0.0, y=0.0, r=0, flip=False):
    """place l'emoji <code> (36×36) : échelle s, coin haut-gauche (x, y), rotation r autour de son centre"""
    t = f"translate({x} {y}) scale({s})"
    if r: t += f" rotate({r} 18 18)"
    if flip: t += " translate(36 0) scale(-1 1)"
    return f'<g transform="{t}" filter="url(#dzSh)">{inner(code)}</g>'

FEAT = "url(#dzFeat)"
DEFS = ('<defs>'
        '<radialGradient id="dzFace" cx="0.42" cy="0.3" r="0.78"><stop offset="0" stop-color="#FFE97A"/><stop offset="0.45" stop-color="#FFD43B"/><stop offset="0.82" stop-color="#FDBA22"/><stop offset="1" stop-color="#F29A12"/></radialGradient>'
        '<radialGradient id="dzRim" cx="0.5" cy="0.42" r="0.6"><stop offset="0.8" stop-color="#E07A00" stop-opacity="0"/><stop offset="1" stop-color="#D86F00" stop-opacity="0.35"/></radialGradient>'
        '<radialGradient id="dzShine" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>'
        '<radialGradient id="dzRed" cx="0.42" cy="0.3" r="0.8"><stop offset="0" stop-color="#FF8A5C"/><stop offset="0.6" stop-color="#F0463A"/><stop offset="1" stop-color="#C8261F"/></radialGradient>'
        '<linearGradient id="dzFeat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B3E14"/><stop offset="1" stop-color="#3A1F07"/></linearGradient>'
        '<linearGradient id="dzMouth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A2A0E"/><stop offset="1" stop-color="#2E1405"/></linearGradient>'
        '<linearGradient id="dzTongue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8FA3"/><stop offset="1" stop-color="#E5536F"/></linearGradient>'
        '<linearGradient id="dzTear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD0FF"/><stop offset="1" stop-color="#3E9BEA"/></linearGradient>'
        '<linearGradient id="dzWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E9EEF3"/></linearGradient>'
        '<radialGradient id="dzBlush" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FF7A8A" stop-opacity="0.55"/><stop offset="1" stop-color="#FF7A8A" stop-opacity="0"/></radialGradient>'
        '<linearGradient id="dzHand" x1="0.2" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#FFE97F"/><stop offset="0.55" stop-color="#FFD23F"/><stop offset="1" stop-color="#F6AE24"/></linearGradient>'
        '<linearGradient id="dzDenim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4C7CB8"/><stop offset="1" stop-color="#22467A"/></linearGradient>'
        '<filter id="dzSh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="0.55"/><feOffset dy="0.5" result="b"/><feFlood flood-color="#9A5200" flood-opacity="0.6"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
        '</defs>')

# ---------- visage ----------
def face(red=False, shine=True):
    f = "url(#dzRed)" if red else "url(#dzFace)"
    return (f'<circle cx="18" cy="18" r="18" fill="{f}"/><circle cx="18" cy="18" r="18" fill="url(#dzRim)"/>'
            + ('<ellipse cx="15" cy="7.2" rx="9.5" ry="5" fill="url(#dzShine)"/>' if shine else ""))

def st(d, w=2.2, c=FEAT):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'

def fl(d, c=FEAT):
    return f'<path d="{d}" fill="{c}"/>'

def taper(p0, p1, p2, w, ends=0.38, c=FEAT, n=18):
    """trait effilé le long d'une courbe quadratique (épais au milieu, fin aux bouts) : rendu « Apple »"""
    import math
    pts = []
    for i in range(n + 1):
        t = i / n
        x = (1-t)**2*p0[0] + 2*(1-t)*t*p1[0] + t**2*p2[0]
        y = (1-t)**2*p0[1] + 2*(1-t)*t*p1[1] + t**2*p2[1]
        dx = 2*(1-t)*(p1[0]-p0[0]) + 2*t*(p2[0]-p1[0])
        dy = 2*(1-t)*(p1[1]-p0[1]) + 2*t*(p2[1]-p1[1])
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        hw = w / 2 * (ends + (1 - ends) * math.sin(math.pi * t))
        pts.append((x, y, nx, ny, hw))
    a = [f"{x+nx*h:.2f} {y+ny*h:.2f}" for x, y, nx, ny, h in pts]
    b = [f"{x-nx*h:.2f} {y-ny*h:.2f}" for x, y, nx, ny, h in reversed(pts)]
    x0, y0, _, _, h0 = pts[0]; x1, y1, _, _, h1 = pts[-1]
    return (f'<path d="M{a[0]}L{"L".join(a[1:])}A{h1:.2f} {h1:.2f} 0 0 1 {b[0]}L{"L".join(b[1:])}A{h0:.2f} {h0:.2f} 0 0 1 {a[0]}Z" fill="{c}"/>')

def eye(cx, cy, rx=2.2, ry=3.1):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{FEAT}"/><ellipse cx="{cx-0.6}" cy="{cy-1.2}" rx="0.7" ry="0.9" fill="#FFFFFF" opacity="0.7"/>'

def eye_white(cx, cy, r=4.0, px=0.0, py=0.0, pr=None):
    pr = pr or r * 0.52
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#dzWhite)" stroke="#C98A1E" stroke-width="0.5"/>'
            f'<circle cx="{cx+px}" cy="{cy+py}" r="{pr}" fill="{FEAT}"/><circle cx="{cx+px-pr*0.35}" cy="{cy+py-pr*0.4}" r="{pr*0.3}" fill="#FFFFFF"/>')

def eye_happy(cx, cy, w=6.0):
    return st(f"M{cx-w/2} {cy+1.2}Q{cx} {cy-2.6} {cx+w/2} {cy+1.2}", 2.3)

def eye_sad_closed(cx, cy, w=6.0):
    return st(f"M{cx-w/2} {cy-0.6}Q{cx} {cy+2.4} {cx+w/2} {cy-0.6}", 2.1)

def wink(cx, cy, w=6.0):
    return st(f"M{cx-w/2} {cy+0.6}Q{cx} {cy-1.8} {cx+w/2} {cy+0.6}", 2.3)

def eye_lid(cx, cy, r=3.9, px=0.0, lid=0.45):
    """œil mi-clos (paupière lourde) : blanc + pupille basse + paupière couleur visage + trait"""
    i = uid("c")
    top = cy - r + 2 * r * lid
    return (f'<clipPath id="{i}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#dzWhite)"/>'
            f'<g clip-path="url(#{i})"><circle cx="{cx+px}" cy="{cy+r*0.35}" r="{r*0.55}" fill="{FEAT}"/>'
            f'<rect x="{cx-r-1}" y="{cy-r-1}" width="{2*r+2}" height="{top-(cy-r)+1}" fill="#FDCB34"/></g>'
            + st(f"M{cx-r} {top}L{cx+r} {top}", 1.6))

def brow(x1, y1, x2, y2, bend=0.0, w=1.9):
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 - bend
    return st(f"M{x1} {y1}Q{mx} {my} {x2} {y2}", w)

def smile(x1=10.5, x2=25.5, y=23.5, d=4.5, w=2.3):
    return st(f"M{x1} {y}Q18 {y+d} {x2} {y}", w)

def flat(x1=13, x2=23, y=25.5, w=2.2):
    return st(f"M{x1} {y}L{x2} {y}", w)

def frown(x1=12.5, x2=23.5, y=27, d=3.4):
    return st(f"M{x1} {y}Q18 {y-d} {x2} {y}", 2.3)

def grin(y=21, w=17, h=9):
    """grand sourire ouvert : bouche foncée, dents, langue"""
    x1, x2 = 18 - w / 2, 18 + w / 2
    i = uid("m")
    d = f"M{x1} {y}Q18 {y+1.4} {x2} {y}Q{x2-1} {y+h} 18 {y+h}Q{x1+1} {y+h} {x1} {y}Z"
    return (f'<clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="url(#dzMouth)"/>'
            f'<g clip-path="url(#{i})"><rect x="{x1}" y="{y-1}" width="{w}" height="{h*0.34+1}" fill="url(#dzWhite)"/>'
            f'<ellipse cx="18" cy="{y+h}" rx="{w*0.3}" ry="{h*0.38}" fill="url(#dzTongue)"/></g>')

def o_mouth(cx=18, cy=26, rx=3.6, ry=4.2):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="url(#dzMouth)"/><ellipse cx="{cx}" cy="{cy+ry*0.45}" rx="{rx*0.6}" ry="{ry*0.4}" fill="url(#dzTongue)"/>'

def kiss(cx=19, cy=25):
    return st(f"M{cx-1} {cy-3}Q{cx+2.6} {cy-2.2} {cx} {cy}Q{cx+2.8} {cy+0.8} {cx-0.6} {cy+3}", 2.1)

def blush(cx, cy, r=3.6):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#dzBlush)"/>'

def tears(xs=(11.5, 24.5), y=16.5, bottom=34):
    out = ""
    for x in xs:
        out += f'<path d="M{x-2} {y}L{x+2} {y}L{x+2.4} {bottom}Q{x} {bottom+1.2} {x-2.4} {bottom}Z" fill="url(#dzTear)" opacity="0.92"/>'
    return out

def drop(cx, cy, s=1.0):
    return f'<path transform="translate({cx} {cy}) scale({s})" d="M0 -3.2C1.2 -1.4 2.2 -0.2 2.2 1.1A2.2 2.2 0 0 1 -2.2 1.1C-2.2 -0.2 -1.2 -1.4 0 -3.2Z" fill="url(#dzTear)"/>'

def teeth_bite(y=24.2):
    """dents serrées sur la langue (l'emoji DZ)"""
    return (f'<rect x="10.5" y="{y}" width="15" height="6.4" rx="3.2" fill="url(#dzWhite)" stroke="{FEAT}" stroke-width="1.6"/>'
            f'<path d="M13.4 {y+3.2}L22.6 {y+3.2}" stroke="#B9C3CE" stroke-width="0.9"/>'
            f'<ellipse cx="18" cy="{y+3.4}" rx="4.2" ry="1.9" fill="url(#dzTongue)"/>'
            f'<path d="M13.4 {y+0.2}V{y+6.2}M22.6 {y+0.2}V{y+6.2}" stroke="#C9D2DB" stroke-width="0.7"/>')

def hand_L(x, y, s=1.0):
    """main qui fait le « L » (index levé, pouce à l'horizontale) — dessinée dans le style du set"""
    o = 'stroke="#D98A14" stroke-width="0.55" stroke-linejoin="round"'
    return (f'<g transform="translate({x} {y}) scale({s})" filter="url(#dzSh)">'
            f'<rect x="2.6" y="0" width="4.4" height="13" rx="2.2" fill="url(#dzHand)" {o}/>'
            f'<rect x="6" y="11.4" width="13.4" height="4.6" rx="2.3" fill="url(#dzHand)" {o}/>'
            f'<path d="M1.6 10.6c0-1.6 1.2-2.6 2.8-2.6h3.2c1.6 0 2.8 1.2 2.8 2.8v8.6c0 2.6-2 4.4-4.6 4.4h-.6c-2 0-3.6-1.6-3.6-3.6z" fill="url(#dzHand)" {o}/>'
            f'<path d="M2.2 14.6h4.2M2.2 17.8h4.2M2.6 20.8h3.6" stroke="#E39A20" stroke-width="0.6" stroke-linecap="round"/>'
            f'<rect x="3.6" y="0.8" width="2.4" height="2.2" rx="1.1" fill="#FFF3C4" opacity="0.8"/>'
            '</g>')

def g(content, s=1.0, x=0.0, y=0.0, r=0):
    t = f"translate({x} {y}) scale({s})" + (f" rotate({r} 18 18)" if r else "")
    return f'<g transform="{t}">{content}</g>'

def svg(*els):
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">' + DEFS + "".join(els) + "</svg>"

E = {}
def F(feat, s=1.0, x=0.0, y=0.0, red=False, r=0):
    return g(face(red) + feat, s, x, y, r)

EYES = eye(12.2, 14.5) + eye(23.8, 14.5)

# 01 · Le boss
E["boss"] = svg(
    F(kiss(20.6, 26.4) + '<path d="M24.6 24.2c-.6-1.4-2.6-1-2.3.5.3 1.2 2.3 2.4 2.3 2.4s2-1.2 2.3-2.4c.3-1.5-1.7-1.9-2.3-.5z" fill="#F0463A"/>', 0.74, 4.7, 8.2),
    part("1f576", 0.56, 7.9, 9.4),
    part("1f451", 0.46, 9.7, -1.2),
    part("270c", 0.4, -1.2, 19.6, r=-12),
    part("1f4b5", 0.42, 21.2, 20.4, r=18),
)
# 02 · Respect : lunettes sur le front, salut militaire, air sérieux
E["respect"] = svg(
    F(eye(12.4, 17) + eye(23.6, 17) + brow(9.5, 12.4, 15, 11.6, 0.6) + brow(21, 11, 26.6, 12.6, 1.2) + flat(13.5, 22.5, 26), 0.82, 0.5, 6.4),
    part("1f576", 0.52, 6, 1.2, r=-6),
    part("1fae1", 0.0, 0, 0) if False else part("270b", 0.44, 20.2, 2.4, r=-38),
)
# 03 · Mlih : clin d'œil, joues roses, OK
E["mlih"] = svg(
    F(eye(12.4, 14.6) + wink(23.8, 15) + blush(9.4, 21) + blush(26.8, 21) + smile(11.5, 24.5, 22.5, 4.4), 0.8, 7.2, 1.2),
    part("1f44c", 0.42, 0, 19.8, r=-10),
    part("2728", 0.22, 1.2, 4.2),
)
# 04 · Fauché : on retourne la poche, elle est vide
E["fauche"] = svg(
    '<path d="M22 2h12.4c.9 0 1.6.7 1.6 1.6V34H22z" fill="url(#dzDenim)"/>'
    '<path d="M22 6.5c2.2 0 3.6 1 3.6 3" fill="none" stroke="#9FC0E6" stroke-width="0.8" stroke-dasharray="1.2 1"/>'
    '<path d="M22.4 7.6C18 6.8 12.6 9.6 11.6 13.6c-.6 2.5 1.4 4.3 4 3.8 2.8-.6 5.4-2.4 7-4.4z" fill="url(#dzWhite)" stroke="#B9C7D6" stroke-width="0.7"/>'
    '<path d="M14.6 12.8c1.6-.6 3.6-1.4 5.4-2.8" fill="none" stroke="#C9D5E2" stroke-width="0.7"/>',
    part("1f90f", 0.56, -1.4, 6.8, r=12),
)
# 05 · Hbel : un œil à moitié fermé, l'autre grand ouvert
E["hbel"] = svg(F(eye_lid(11.8, 15, 3.8, 0.4, 0.5) + eye_white(24.4, 14.6, 4.6, 0.3, 0.2, 2.2) + smile(12.5, 23, 24.5, 3.2, 2.1)))
# 06 · Regard en coin
E["side_eye"] = svg(F(eye(7.6, 15.6, 2.0, 1.4) + brow(5.6, 13.4, 10, 13.6, 0, 1.6) + eye(16.6, 15.6, 2.0, 1.4) + brow(14.6, 13.4, 19, 13.6, 0, 1.6) + flat(5.4, 12.2, 24.6, 2)))
# 07 · Khalini : air las, main levée « stop »
E["khalini"] = svg(
    F(brow(8, 10.6, 14.6, 12.6, -0.4) + brow(21.4, 12.6, 28, 10.6, -0.4) + eye_sad_closed(11.6, 16.4) + eye_sad_closed(24.4, 16.4) + flat(13.5, 22.5, 26), 0.86, 0, 0),
    part("270b", 0.54, 17.2, 15.4, r=8),
)
# 08 · Fhemtha : j'ai capté (doigt sur la tempe, sourire en coin)
E["fhemtha"] = svg(
    F(eye_lid(12, 15, 3.4, 1.2, 0.5) + eye_lid(24, 15, 3.4, 1.2, 0.5) + brow(8.4, 10.6, 15, 10, 1) + brow(20.6, 10, 27.4, 10.8, 1) + st("M12.5 24.6Q19 28.4 25.4 22.6", 2.3), 0.86, 5, 2),
    part("261d", 0.48, -1.2, 6.4, r=-28),
)
# 09 · Hhhh : on rit en cachant sa bouche
E["hhhh"] = svg(
    F(eye_happy(12, 14.8) + eye_happy(24, 14.8) + blush(8.6, 20.6) + blush(27.4, 20.6) + drop(29.6, 12.6, 0.9), 0.9, 0, 1.8),
    part("270b", 0.5, 12.4, 17, r=-18),
)
# 10 · Ya mma : larmes en cascade, poing sous la bouche
E["ya_mma"] = svg(
    F(brow(7.8, 11.2, 14.6, 9.4, -0.6) + brow(21.4, 9.4, 28.2, 11.2, -0.6) + eye_sad_closed(11.6, 15) + eye_sad_closed(24.4, 15) + tears((11.6, 24.4), 16, 33) + frown(14, 22, 27.4, 2.2)),
    part("270a", 0.42, 11, 20.6),
)
# 11 · Top : clin d'œil, grand sourire, deux pouces levés
E["top"] = svg(
    F(eye(12.4, 13.4) + wink(23.8, 13.8) + grin(19.6, 17, 8.6), 0.78, 3.96, 1.4),
    part("1f44d", 0.44, -1, 17.8, r=-8),
    part("1f44d", 0.44, 20.6, 17.8, r=8, flip=True),
)
# 12 · Ana fahem : le doigt sur le nez, les yeux qui roulent
E["ana_fahem"] = svg(
    F(eye_white(11.6, 13.6, 4.4, -1.4, -1.2, 2.1) + eye_white(24.4, 13.6, 4.4, -1.4, -1.2, 2.1) + flat(20.4, 25.4, 26, 2)),
    part("261d", 0.5, 7.8, 11.4, r=4),
)
# 14 · Loser : le « L » sur le front, sourire narquois
E["loser"] = svg(
    F(eye_lid(13, 15.6, 3.4, 1.0, 0.52) + eye_lid(25, 15.6, 3.4, 1.0, 0.52) + brow(21, 10.8, 28, 11.4, 1) + st("M12.6 25Q19.5 29 26 23.6", 2.3), 0.84, 5.6, 5.4),
    part("1f448", 0.5, 2.2, -1.6, r=90),
)
# 15 · 3ayni 3lik : « je te surveille » (V sous les yeux)
E["3ayni_3lik"] = svg(
    F(eye_lid(11.8, 14, 4.0, 0, 0.42) + eye_lid(24.2, 14, 4.0, 0, 0.42) + brow(7.6, 9.4, 15.4, 10.6, -0.4) + brow(20.6, 10.6, 28.4, 9.4, -0.4)),
    part("270c", 0.6, 7.2, 14.4),
)
# 16 · Machi ana : les mains levées, « c'est pas moi »
E["machi_ana"] = svg(
    F(brow(9.6, 11.6, 15, 12.6, -0.3) + brow(21, 12.6, 26.4, 11.6, -0.3) + eye_sad_closed(12.4, 16.4, 5.4) + eye_sad_closed(23.6, 16.4, 5.4) + st("M14 26Q18 24.4 22 26", 2.1) + drop(28.6, 9.6, 0.9), 0.74, 4.68, 6.4),
    part("270b", 0.42, -1.2, 1, r=-14),
    part("270b", 0.42, 22.1, 1, r=14, flip=True),
)
# 17 · Qahwa : endormi, le café fume
E["qahwa"] = svg(
    F(brow(8.4, 11, 14.6, 10.4, 0.4) + brow(21.4, 10.4, 27.6, 11, 0.4) + eye_sad_closed(12, 15.6) + eye_sad_closed(24, 15.6) + st("M15.6 25.6Q18 24.6 20.4 25.6", 2), 0.84, 5.76, 3),
    part("2615", 0.46, 0, 19.4),
    part("1f4a4", 0.34, 23.6, -0.6),
)
# 18 · 3afak : en larmes, mains jointes
E["3afak"] = svg(
    F(brow(7.8, 10.6, 14.4, 8.6, -0.6) + brow(21.6, 8.6, 28.2, 10.6, -0.6) + eye(12, 15, 2.3, 2.6) + eye(24, 15, 2.3, 2.6) + tears((11.6, 24.4), 17.4, 33.4)),
    part("1f64f", 0.5, 9, 18.6),
)
# 19 · Ya hasra : un sourire, les yeux qui brillent de larmes
E["ya_hasra"] = svg(F(brow(8, 10.6, 14.6, 9.4, -0.5) + brow(21.4, 9.4, 28, 10.6, -0.5) + eye(12, 15, 2.3, 3) + eye(24, 15, 2.3, 3)
    + '<path d="M9.6 18h4.8l.5 13.4c-1.6 1-4.2 1-5.8 0z" fill="url(#dzTear)" opacity="0.45"/><path d="M21.6 18h4.8l.5 13.4c-1.6 1-4.2 1-5.8 0z" fill="url(#dzTear)" opacity="0.45"/>'
    + smile(11.5, 24.5, 24.2, 3.4)))
# 20 · Chouf : on baisse les lunettes pour regarder
E["chouf"] = svg(
    F(eye_white(12, 13.2, 4.2, 0, 0.6, 2.1) + eye_white(24, 13.2, 4.2, 0, 0.6, 2.1) + brow(7.6, 7.4, 15, 6.8, 1.2) + brow(21, 6.8, 28.4, 7.4, 1.2) + st("M15 27.6Q18 26.4 21 27.6", 2), 0.88, 4.3, 0.4),
    part("1f576", 0.62, 6.8, 14.2),
    part("1f90f", 0.4, -0.6, 16.6, r=-10),
)
# 21 · Sabr : je souris… mais ça brûle à l'intérieur
E["sabr"] = svg(
    part("1f525", 0.6, 1, -1.6, r=-14), part("1f525", 0.6, 13.4, -1.6, r=14),
    F(eye_happy(12, 15.4) + eye_happy(24, 15.4) + blush(8.4, 21) + blush(27.6, 21) + smile(12, 24, 23.4, 4), 0.8, 3.6, 7.2),
    part("1f4a2", 0.28, 22.8, 9),
)
# 22 · La claquette : elle arrive en pleine figure
E["claquette"] = svg(
    F(st("M8.6 14.4l5.4 1.6M8.6 18.2l5.4-1.6", 2.1) + brow(20.6, 9.2, 27, 11, -0.4) + eye(23.8, 15.4, 2, 2.8) + o_mouth(13.6, 26.6, 3, 3.6), 0.9, 0, 3.6),
    part("1fa74", 0.62, 15.2, -1, r=32),
    part("1f1e9-1f1ff", 0.2, 24.4, 8.6, r=32),
    st("M30.8 24.4l3.4 1.4M29.8 28.4l3.2 2.6", 1.6, "#F29A12"),
)
# 23 · Zh9t : on baille d'ennui
E["zh9t"] = svg(
    F(eye_lid(12, 14.6, 3.8, 0, 0.55) + eye_lid(24, 14.6, 3.8, 0, 0.55) + brow(8.4, 9.4, 15.2, 9.6, 0.4) + brow(20.8, 9.6, 27.6, 9.4, 0.4) + o_mouth(20.4, 25.6, 5.2, 4.6), 0.92, 2.9, 0),
    part("270b", 0.46, -0.4, 17.8, r=-24),
)
# 24 · Chak : un sourcil levé, ça charge…
E["chak"] = svg(
    F(eye(13, 16.4, 2.1, 2.9) + eye(25, 16.4, 2.1, 2.9) + brow(9.6, 12, 15.6, 12.4, 0.2) + brow(21.6, 10.4, 28, 8.2, 1.4) + flat(13.5, 24.5, 26.2), 0.92, 2.9, 2.9),
    st("M6.2 2.6v2.6M9.4 3.6l-1.4 2.2M11.4 6.6l-2.2 1.2M3 3.6l1.4 2.2M1 6.6l2.2 1.2M12 9.8H9.4", 1.4, "#7C8794"),
)
# 25 · La classe : grosses lunettes, OK sur la branche
E["classe"] = svg(
    F(eye_white(12, 15, 4.6, 0, 0.4, 2.3) + eye_white(24, 15, 4.6, 0, 0.4, 2.3) + brow(7.6, 8.2, 15, 7.4, 1.2) + brow(21, 7.4, 28.4, 8.2, 1.2) + st("M14 28Q18 29.4 22 28", 2), 0.88, 0, 2),
    part("1f576", 0.7, -1.6, 9.6),
    part("1f44c", 0.4, 22.4, 4.4, r=-20),
)
# 26 · Ma nsma3ch : les doigts dans les oreilles
E["ma_nsma3ch"] = svg(
    F(eye_happy(12, 15) + eye_happy(24, 15) + grin(19.6, 16, 8.2), 0.74, 4.68, 4.68),
    part("1f449", 0.36, -0.6, 11.2),
    part("1f448", 0.36, 23.6, 11.2),
)
# 27 · Wach hada ?! : on regarde entre ses doigts
E["wach_hada"] = svg(part("1fae3", 0.92, 1.44, 2.6), part("2753", 0.3, 25, -0.6, r=10))
# 28 · Psst : clin d'œil, le doigt sur la bouche
E["psst"] = svg(
    F(eye(12.4, 14.4) + wink(23.8, 14.6) + brow(20.4, 9.4, 27.4, 10.2, 1)),
    part("261d", 0.5, 10.4, 13.2, r=-6),
)
# 29 · Bien vu : clin d'œil, sourire, et on te pointe du doigt
E["bien_vu"] = svg(
    F(eye(12.4, 14) + wink(23.8, 14.4) + grin(20.2, 16, 7.8), 0.84, 0, 1.4),
    part("1f449", 0.44, 20.8, 19.2, r=-30),
)
# 31 · L'emoji DZ : on se mord la langue, « tu vas voir… »
E["dz"] = svg(F(brow(8, 9.6, 15, 12, -0.4, 2.2) + brow(21, 12, 28, 9.6, -0.4, 2.2) + eye(12.2, 16.2, 2.2, 2.6) + eye(23.8, 16.2, 2.2, 2.6) + teeth_bite(23.4)))
# 32 · Cheh ! : le poing qui tape dans la main
E["cheh"] = svg(
    part("1faf4", 0.62, 6.8, 13.4),
    part("1f91c", 0.54, 2.6, 0.6, r=-12),
    st("M28.6 6.6l3-2.4M30.6 11.2l3.6-.4M27 2.6l1-3", 1.6, "#F29A12"),
)
# 34 · Tahya Djazaïr : grand sourire, drapeau à la main
E["tahya_djazair"] = svg(
    '<rect x="5.6" y="1.4" width="1.6" height="33" rx="0.8" fill="#A9B4C0"/><circle cx="6.4" cy="1.6" r="1.4" fill="#F2B12C"/>',
    '<g transform="translate(7 2.2)"><path d="M0 0q7 -1.6 14 .6t14 -.4v12.6q-7 1.6-14-.6T0 12.6z" fill="#FFFFFF" stroke="#D5DEE6" stroke-width="0.4"/><path d="M0 0q3.6 -.8 7 -.2v13.2Q3.6 12.2 0 12.6z" fill="#006233"/><path d="M7 -.2q3.6 .4 7 .8v12.6q-3.4-.6-7-.2z" fill="#006233"/><circle cx="14" cy="6.4" r="3.4" fill="#D20F34"/><circle cx="15" cy="6.4" r="2.8" fill="#FFFFFF"/><path d="M16.8 4.6l.6 1.4 1.5.1-1.2 1 .4 1.5-1.3-.8-1.3.8.4-1.5-1.2-1 1.5-.1z" fill="#D20F34"/></g>',
    F(eye(12, 13.6) + eye(24, 13.6) + grin(19.4, 18, 9.2), 0.62, 13.2, 13.2),
    part("270a", 0.34, 0.2, 21.4),
)
# 35 · Ma3jbnich : sourcils froncés, pouce en bas
E["ma3jbnich"] = svg(
    F(brow(9, 11.2, 15.4, 13.4, -0.2, 2.2) + brow(20.6, 13.4, 27, 11.2, -0.2, 2.2) + eye(12.6, 16.6, 2, 2.4) + eye(23.4, 16.6, 2, 2.4) + frown(12.5, 23.5, 27.2, 3.6), 0.86, 5, 0.6),
    part("1f44e", 0.48, -1, 17.6, r=6),
)
# --- sans image de référence : même style ---
E["ya3tik_saha"] = svg(
    F(eye_happy(12, 15) + eye_happy(24, 15) + blush(8.6, 20.8) + blush(27.4, 20.8) + smile(11.5, 24.5, 23.2, 4.4), 0.86, 0, 0),
    part("2764", 0.36, 20.6, 19.4, r=8),
    part("1f64f", 0.4, 21.4, 21.6) if False else "",
)
E["nervi"] = svg(F(brow(8, 9.6, 15, 12.6, -0.4, 2.4) + brow(21, 12.6, 28, 9.6, -0.4, 2.4) + eye(12.4, 16.6, 2.1, 2.4) + eye(23.6, 16.6, 2.1, 2.4) + frown(12.5, 23.5, 27.4, 3.6), red=True), part("1f4a2", 0.34, 23.6, -0.4))
E["m3ak"] = svg(
    F(eye_happy(12, 14.6) + eye_happy(24, 14.6) + blush(8.4, 20.4) + blush(27.6, 20.4) + smile(12, 24, 22.4, 4.6), 0.84, 2.9, 1.4),
    part("1faf6", 0.5, 9, 18.4),
)
E["rani_jay"] = svg(part("1f4a8", 0.46, -0.6, 17.4), part("1f3c3-200d-27a1-fe0f", 0.86, 5.4, 2.4))
E["wach_galt"] = svg(
    F(eye(12.4, 16) + eye(23.6, 16) + brow(8.6, 12, 15, 11.8, 0.4) + brow(21, 10.4, 27.4, 8.6, 1.4) + st("M13.6 26.4Q18 25 22.6 26.6", 2.1), 0.86, 0, 2.6),
    part("1f442", 0.42, 21.4, 6.6, r=8),
)
E["jul"] = svg(part("1f91f", 0.62, -0.6, 5, r=-10), part("1f918", 0.62, 14.4, 5, r=10))
E["tahya_djazair_mini"] = ""
del E["tahya_djazair_mini"]


# ======================= NOUVEAUX (01/12) : expressions du quotidien en Algérie =======================
# Inchallah… (le « peut-être » qui veut souvent dire non) : regard en coin, paumes ouvertes
E["inchallah"] = svg(
    F(eye_lid(11.4, 15, 3.5, -1.6, 0.5) + eye_lid(23.4, 15, 3.5, -1.6, 0.5) + brow(7.8, 10.6, 14.6, 10.6, 0.6) + brow(20, 10.6, 26.8, 10.2, 0.8) + st("M12.6 25.4Q18 26.6 23.4 24.2", 2.1), 0.8, 3.6, 0),
    part("1f932", 0.56, 7.9, 16),
)
# Hamdoullah : soulagé, les mains levées
E["hamdoullah"] = svg(
    F(eye_sad_closed(12, 15.6) + eye_sad_closed(24, 15.6) + brow(8.4, 10.4, 14.8, 9.6, 0.6) + brow(21.2, 9.6, 27.6, 10.4, 0.6) + smile(12.5, 23.5, 23.6, 3.4) + blush(8.6, 21) + blush(27.4, 21), 0.76, 4.3, 8.6),
    part("1f64c", 0.56, 7.9, -1.2),
)
# Mabrouk : félicitations (mariage, bac, naissance…)
E["mabrouk"] = svg(
    F(eye_happy(12, 14.6) + eye_happy(24, 14.6) + blush(8.4, 20.6) + blush(27.6, 20.6) + grin(19.6, 16, 8.4), 0.8, 7.2, 7.2),
    part("1f389", 0.46, -0.6, -0.6),
    part("1f48d", 0.3, 26, 0.6),
)
# La coupure : l'électricité a sauté, on s'éclaire à la bougie
E["coupure"] = svg(
    '<circle cx="18" cy="18" r="18" fill="#1E2A44" opacity="0"/>',
    F(eye_white(12.4, 15.4, 4, 1.2, -0.6, 1.8) + eye_white(23.6, 15.4, 4, 1.2, -0.6, 1.8) + flat(14.6, 21.6, 26.4, 2) + '<circle cx="18" cy="18" r="18" fill="#0B1530" opacity="0.38"/>', 0.84, 0, 0),
    part("1f56f", 0.5, 19, 17.6),
)
# Makanch réseau : plus de 4G / pas de connexion
E["makanch_reseau"] = svg(
    F(brow(8.4, 11, 15, 12.6, -0.3) + brow(21, 12.6, 27.6, 11, -0.3) + eye(12.2, 16.6, 2, 2.6) + eye(23.8, 16.6, 2, 2.6) + frown(13, 23, 27, 2.6), 0.84, 0, 5.76),
    part("1f4f6", 0.42, 20.9, 0),
    part("274c", 0.24, 28, 8.6),
)
# La chaîne du lait : on attend son sachet de lait
E["sachet_lait"] = svg(
    F(eye_lid(12, 15.2, 3.6, 0, 0.5) + eye_lid(24, 15.2, 3.6, 0, 0.5) + flat(13.4, 22.6, 25.8, 2) + drop(29.2, 9.4, 0.85), 0.82, 0, 0),
    '<g filter="url(#dzSh)"><path d="M21.6 18.6h11.6l1.6 4.2-.8 12.2c-.1 1-1 1.6-2 1.6H22.6c-1 0-1.8-.7-2-1.6l-.6-12.2z" fill="url(#dzWhite)" stroke="#9CB6CF" stroke-width="0.5"/>'
    '<path d="M21.6 18.6h11.6l.6 1.8H21z" fill="#2F7FD0"/><rect x="22.6" y="24.4" width="9.6" height="6" rx="1.2" fill="#2F7FD0"/>'
    '<text x="27.4" y="28.9" font-family="Arial, sans-serif" font-size="3.6" font-weight="900" fill="#FFFFFF" text-anchor="middle">LAIT</text></g>',
)
# 3la rasi : « avec plaisir », la main posée sur la tête
E["3la_rasi"] = svg(
    F(eye_happy(12, 16.6) + eye_happy(24, 16.6) + blush(8.6, 22) + blush(27.4, 22) + smile(12, 24, 24.6, 3.6), 0.84, 2.9, 5.6),
    part("270b", 0.52, 8.4, -1.6, r=-90),
)
# Khoya : entre frères (poings qui se cognent, avec le cœur)
E["khoya"] = svg(
    part("1f91d", 0.92, 1.44, 5.6),
    part("2764", 0.34, 11.9, -0.6),
)
# Ramadan karim : sourire, croissant et lanterne
E["ramadan_karim"] = svg(
    F(eye_happy(12, 15) + eye_happy(24, 15) + blush(8.6, 20.8) + blush(27.4, 20.8) + smile(12, 24, 23.4, 3.6), 0.78, 0, 7.9),
    part("1f319", 0.36, 22.6, -0.4),
    part("1f3ee", 0.42, 21, 15.4),
)
# Saha ftourek : bon appétit (la chorba fume)
E["saha_ftourek"] = svg(
    F(eye_happy(12, 14.6) + eye_happy(24, 14.6) + o_mouth(18, 24.6, 3, 3) + blush(8.6, 20.2) + blush(27.4, 20.2), 0.78, 3.96, 0),
    part("1f963", 0.6, 7.2, 14.6),
    st("M12.6 13.6q-1.2-1.6 0-3.2M18 12.6q-1.2-1.6 0-3.2M23.4 13.6q-1.2-1.6 0-3.2", 1.2, "#C9D2DB"),
)
# Hittiste : on tient le mur (on s'ennuie, rien à faire)
E["hittiste"] = svg(
    part("1f9f1", 0.6, -1.8, 13.4) + part("1f9f1", 0.6, -1.8, 2),
    F(eye_lid(12, 15, 3.6, 1.4, 0.55) + eye_lid(24, 15, 3.6, 1.4, 0.55) + flat(13.4, 21, 25.6, 2), 0.82, 6.5, 5.6),
)
# Le BAC : stress des examens (sueur, livres)
E["bac"] = svg(
    F(brow(7.8, 11.6, 14.6, 9.6, -0.5) + brow(21.4, 9.6, 28.2, 11.6, -0.5) + eye_white(12, 15.4, 3.8, 0, 0.4, 1.7) + eye_white(24, 15.4, 3.8, 0, 0.4, 1.7) + st("M13 26.4l2-1.4 2 1.4 2-1.4 2 1.4 2-1.4", 1.7) + drop(29.6, 8, 1), 0.82, 0, 0),
    part("1f4da", 0.5, 18, 18),
)

for k, v in E.items():
    (OUT / f"{k}.svg").write_text(v, encoding="utf-8")
print(len(E))
