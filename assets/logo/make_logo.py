"""Draws the SBS mark. Run from anywhere:  python3 make_logo.py   (needs fontTools and rsvg-convert)

The initials are element symbols. S-B-S is the sulfur-boron-sulfur edge of a six-membered ring
(2-methyl-4H-1,3,2-dithiaborinine, SMILES CB1SCC=CS1); boron's third bond is the handle that turns the
ring into a magnifying glass, and the C=C double bond is the glint on its lens: chemistry and search.
"""
import math
import subprocess
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
FONT = TTFont(HERE.parent.parent / "fonts" / "HankenGrotesk-SemiBold.ttf")
INK, PAPER, TEAL, VERMILION, CORAL, SULFUR = "#0F1B18", "#F1F4EE", "#00776F", "#E0432A", "#FF7A5C", "#FFC93C"

R = 100                       # ring radius; everything below is relative to it
CAP = 56                      # cap height of the letters
# How far a bond stops short of a letter. Letters are taller than wide, so the upright S-B bond
# needs more room than the slanted ones for the gaps to look equal.
UPRIGHT, SLANT, HANDLE_TRIM = 38.5, 34.5, 40
HANDLE = 88                   # length of boron's exocyclic bond
ANGLE = {"B": -30, "S1": 30, "C1": 90, "C2": 150, "C3": 210, "S2": 270}


def at(angle, r=R):
    a = math.radians(angle)
    return r * math.cos(a), -r * math.sin(a)


V = {atom: at(angle) for atom, angle in ANGLE.items()}


def toward(p, q, d):
    n = math.dist(p, q)
    return p[0] + (q[0] - p[0]) / n * d, p[1] + (q[1] - p[1]) / n * d


def line(points, colour, width):
    d = "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in points)
    return f'<path d="{d}" stroke="{colour}" stroke-width="{width}"/>'


def letter(ch, centre, colour):
    glyphs, name = FONT.getGlyphSet(), FONT.getBestCmap()[ord(ch)]
    box, cap = BoundsPen(glyphs), BoundsPen(glyphs)
    glyphs[name].draw(box)
    glyphs[FONT.getBestCmap()[ord("H")]].draw(cap)
    x0, y0, x1, y1 = box.bounds
    k = CAP / (cap.bounds[3] - cap.bounds[1])
    pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    glyphs[name].draw(TransformPen(pen, (k, 0, 0, -k, centre[0] - k * (x0 + x1) / 2, centre[1] + k * (y0 + y1) / 2)))
    return f'<path d="{pen.getCommands()}" fill="{colour}" stroke="none"/>'


def mark(ring, hot, *, letters=True, background=None, corner=0, pad=0):
    w, handle_w, inset = (11.5, 21, 21.5) if letters else (19, 27, 36)
    parts = []
    if letters:
        carbons = [toward(V["S1"], V["C1"], SLANT), V["C1"], V["C2"], V["C3"], toward(V["S2"], V["C3"], SLANT)]
        parts += [line(carbons, ring, w)]
        parts += [line([toward(V[a], V["B"], t), toward(V["B"], V[a], t)], ring, w)
                  for a, t in (("S1", UPRIGHT), ("S2", SLANT))]
    else:
        parts.append(line([V[a] for a in ANGLE], ring, w).replace('" stroke=', 'Z" stroke=', 1))
    mid = ((V["C1"][0] + V["C2"][0]) / 2, (V["C1"][1] + V["C2"][1]) / 2)
    dx, dy = (-c / math.hypot(*mid) * inset for c in mid)
    p, q = [(x + dx, y + dy) for x, y in (V["C2"], V["C1"])]
    parts.append(line([toward(p, q, 20), toward(q, p, 20)], ring, w))
    parts.append(line([at(-30, R + (HANDLE_TRIM if letters else 0)), at(-30, R + HANDLE)], hot, handle_w))
    if letters:
        parts += [letter("S", V["S1"], ring), letter("B", V["B"], hot), letter("S", V["S2"], ring)]
    end = at(-30, R + HANDLE)
    top, bottom = V["C1"][1] - w / 2, V["S2"][1] + (CAP * 0.53 if letters else w / 2)
    x0, x1, y0, y1 = V["C2"][0] - w / 2, end[0] + handle_w / 2, top, bottom
    if background:                                   # square, with the mark centred
        side = max(x1 - x0, y1 - y0) + 2 * pad
        x0, y0 = (x0 + x1 - side) / 2, (y0 + y1 - side) / 2
        x1, y1 = x0 + side, y0 + side
        parts.insert(0, f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{side:.2f}" height="{side:.2f}" '
                        f'rx="{side * corner:.2f}" fill="{background}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.2f} {y0:.2f} {x1 - x0:.2f} {y1 - y0:.2f}" '
            f'role="img" aria-label="SBS" fill="none" stroke-linecap="round" stroke-linejoin="round">'
            f'{"".join(parts)}</svg>\n')


FILES = {
    "sbs-mark": mark(TEAL, VERMILION),               # on light backgrounds (this one is in the CV)
    "sbs-mark-dark": mark(PAPER, CORAL),             # on dark backgrounds
    "sbs-mark-mono": mark(INK, INK),                 # one colour: stamps, fax, engraving
    "sbs-badge": mark("#FFFFFF", SULFUR, background=TEAL, corner=0.22, pad=40),   # avatars, email
    "sbs-icon": mark(TEAL, VERMILION, letters=False),   # 32 px and below, where letters blur
}

if __name__ == "__main__":
    for name, svg in FILES.items():
        (HERE / f"{name}.svg").write_text(svg)
    run = lambda *a: subprocess.run(["rsvg-convert", *map(str, a)], check=True)
    run("-f", "pdf", HERE / "sbs-mark.svg", "-o", HERE / "sbs-mark.pdf")
    run("-w", 512, HERE / "sbs-badge.svg", "-o", HERE / "sbs-badge-512.png")
    run("-w", 1024, HERE / "sbs-mark.svg", "-o", HERE / "sbs-mark-1024.png")
    print("wrote", ", ".join(sorted(p.name for p in HERE.glob("sbs-*"))))
