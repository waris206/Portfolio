"""Builds projects/<slug>/brief.pdf, a five slide landscape brief, from content.mjs.
Run from the repo root: python3 _build/briefs.py   (needs reportlab)"""
import json, re, subprocess, sys, os
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.loads(subprocess.check_output(["node", os.path.join(ROOT, "_build", "dump.mjs")]))
F = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("Sans", F + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("Bold", F + "DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("Mono", F + "DejaVuSansMono.ttf"))
W, H = 960, 540
BG, PANEL, LINE, TEXT, MUTED, FAINT, ACC = (HexColor(x) for x in ["#0a0d11", "#10151b", "#2a3540", "#e8ecef", "#94a1ad", "#5d6a76", "#4fe0b6"])
M = 64

def frame(c, n, kicker, name):
    c.setFillColor(BG); c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColor(LINE)
    for x in range(0, W, 24):
        for y in range(0, H, 24):
            if x > W * 0.55: c.circle(x, y, 0.6, stroke=0, fill=1)
    c.setFont("Mono", 10); c.setFillColor(ACC); c.drawString(M, H - M, kicker.upper())
    c.setFillColor(FAINT); c.drawRightString(W - M, 40, f"{n} / 5")
    c.drawString(M, 40, f"{data['site']['fullName']}  ·  {name}")

def para(c, text, x, y, width, font="Sans", size=15, color=MUTED, lead=1.45):
    c.setFont(font, size); c.setFillColor(color)
    for line in simpleSplit(text, font, size, width):
        c.drawString(x, y, line); y -= size * lead
    return y

def title(c, text, y, size=38, width=W - 2 * M):
    return para(c, text, M, y, width, "Bold", size, TEXT, 1.15)

for p in data["projects"]:
    out = os.path.join(ROOT, "projects", p["slug"], "brief.pdf")
    c = canvas.Canvas(out, pagesize=(W, H))
    c.setTitle(f"{p['name']}, five slide brief"); c.setAuthor(data["site"]["fullName"])
    # 1 cover
    frame(c, 1, p["kind"], p["name"])
    y = title(c, p["name"], H - 170, 56)
    y = para(c, p["pitch"], M, y - 14, 560, size=18)
    c.setFont("Mono", 11); c.setFillColor(FAINT); c.drawString(M, 90, f"{p['status']}  ·  {p['role']}")
    c.showPage()
    # 2 problem
    frame(c, 2, "The problem", p["name"])
    sents = re.split(r"(?<=\.)\s+", " ".join(p["problem"]))
    y = title(c, sents[0], H - 130, 34)
    para(c, " ".join(sents[1:]), M, y - 18, 700, size=17)
    c.showPage()
    # 3 architecture
    frame(c, 3, "How it works", p["name"])
    title(c, "Architecture", H - 130)
    n = len(p["flow"]); gap = 22; bw = (W - 2 * M - gap * (n - 1)) / n; bh = 118; by = 190
    for i, st in enumerate(p["flow"]):
        x = M + i * (bw + gap); key = len(st) > 2 and st[2]
        c.setFillColor(PANEL); c.setStrokeColor(ACC if key else LINE); c.setLineWidth(1.4 if key else 1)
        c.roundRect(x, by, bw, bh, 10, stroke=1, fill=1)
        yy = para(c, st[0], x + 14, by + bh - 28, bw - 28, "Bold", 13, TEXT, 1.25)
        para(c, st[1], x + 14, yy - 6, bw - 28, "Sans", 11, MUTED, 1.4)
        if i < n - 1:
            c.setFillColor(FAINT); c.setFont("Mono", 14); c.drawCentredString(x + bw + gap / 2, by + bh / 2 - 5, "→")
    c.showPage()
    # 4 built
    frame(c, 4, "What I built", p["name"])
    y = title(c, "Key engineering", H - 130)
    y -= 14
    for b in p["built"][:4]:
        c.setFillColor(ACC); c.circle(M + 4, y + 5, 3, stroke=0, fill=1)
        y = para(c, b, M + 20, y, W - 2 * M - 40, size=15) - 12
    c.showPage()
    # 5 results
    frame(c, 5, "Results", p["name"])
    title(c, "Measured outcomes", H - 130)
    rs = p["results"][:3]; cw = (W - 2 * M - 40) / 3
    for i, (fig, what) in enumerate(rs):
        x = M + i * (cw + 20)
        c.setStrokeColor(LINE); c.line(x, 300, x + cw, 300)
        c.setFont("Mono", 30); c.setFillColor(ACC); c.drawString(x, 258, fig)
        para(c, what, x, 232, cw - 6, size=12.5)
    c.setFont("Mono", 10); c.setFillColor(FAINT)
    c.drawString(M, 74, ("Source and data: " + p["repo"].replace("https://", "")) if p.get("repo") else p.get("privateNote", ""))
    c.showPage()
    c.save()
    print("wrote", os.path.relpath(out, ROOT))
