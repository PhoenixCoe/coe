"""Draws the infinity sign (U+221E) that PMC Header and PMC Font do not have, in the same weight and shape as their digits.
Writes public/fonts/PMCInfinity.woff (stands upright: PMC Header, PMC Font Upright) and PMCInfinityItalic.woff (leans like PMC Font).
Both are added to the PMC Symbols faces by scripts/fonts.mjs, so the sign comes out wherever the display or text font is used.
Needs fontTools, numpy and opencv. Run: python3 scripts/infinity.py"""
import math, os, sys
import numpy as np, cv2
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

UPM = 2048
STROKE = 236          # about the thickness of the stem of the digit 1
HALF_W = 690          # centre line: half the width
HALF_H = 330          # centre line: half the height
MID = 830             # the middle of the digits above the baseline
SLANT = 0.20          # PMC Font leans about 11 degrees
PAD = 120

def centre_line(n=1600):
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        d = 1 + math.sin(t) ** 2
        x = HALF_W * math.cos(t) / d * 1.0
        y = (HALF_H / 0.3536) * math.sin(t) * math.cos(t) / d
        pts.append((x, y))
    return pts

def outline(slant, name):
    S = 2                                   # draw at twice the size, then bring the corners back
    W = int((2 * HALF_W + STROKE + 2 * PAD) * S + 700 * S * slant); H = int((2 * HALF_H + STROKE + 2 * PAD) * S)
    img = np.zeros((H, W), np.uint8)
    cx, cy = W / 2, H / 2
    pts = []
    for x, y in centre_line():
        pts.append((cx + (x + slant * y) * S, cy - y * S))
    poly = np.array([pts], np.int32)
    cv2.polylines(img, poly, True, 255, int(STROKE * S), cv2.LINE_AA)
    img = cv2.GaussianBlur(img, (0, 0), 1.2 * S)
    _, bw = cv2.threshold(img, 127, 255, cv2.THRESH_BINARY)
    cs, hier = cv2.findContours(bw, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for c, h in zip(cs, hier[0]):
        if cv2.contourArea(c) < 4000 * S * S / 4: continue
        ap = cv2.approxPolyDP(c, 1.1 * S, True)[:, 0, :].astype(float)
        # back to font units: x from the box centre, y up from the baseline
        pts = [((px - cx) / S, MID + (cy - py) / S) for px, py in ap]
        hole = h[3] != -1
        # TrueType fills clockwise outlines (y up): turn them the right way round
        area = sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) / 2
        cw = area < 0
        if (not hole and not cw) or (hole and cw): pts.reverse()
        out.append(pts)
    allx = [p[0] for c in out for p in c]; lo, hi = min(allx), max(allx)
    shift = 110 - lo
    out = [[(x + shift, y) for x, y in c] for c in out]
    return out, int(round(hi - lo + 220))

def build(path, slant, family):
    contours, adv = outline(slant, family)
    pen = TTGlyphPen(None)
    for c in contours:
        pen.moveTo((round(c[0][0]), round(c[0][1])))
        for p in c[1:]: pen.lineTo((round(p[0]), round(p[1])))
        pen.closePath()
    glyph = pen.glyph()
    empty = TTGlyphPen(None).glyph()
    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(['.notdef', 'infinity'])
    fb.setupCharacterMap({0x221E: 'infinity'})
    fb.setupGlyf({'.notdef': empty, 'infinity': glyph})
    fb.setupHorizontalMetrics({'.notdef': (UPM // 2, 0), 'infinity': (adv, 0)})
    fb.setupHorizontalHeader(ascent=1854, descent=-434)
    fb.setupNameTable({'familyName': family, 'styleName': 'Regular'})
    fb.setupOS2(sTypoAscender=1854, sTypoDescender=-434, usWinAscent=1854, usWinDescent=434, fsType=0)
    fb.setupPost()
    fb.font.flavor = 'woff'
    fb.save(path)
    print(path, 'advance', adv, 'contours', len(contours), 'points', sum(len(c) for c in contours))

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'fonts') if len(sys.argv) < 2 else sys.argv[1]
    build(os.path.join(out, 'PMCInfinity.woff'), 0.0, 'PMC Infinity')
    build(os.path.join(out, 'PMCInfinityItalic.woff'), SLANT, 'PMC Infinity Italic')
