"""The festival market: Edretnor's town square during the festival. Shops along the north side (the smith, the jeweler, the apothecary,
the Watch post), the market stalls in the west, the fountain in the middle, and the festival's square activities in the south and east
(the shooting gallery, the arm-wrestling table, the drinking horn, the bell snatch, the crier's stage, the masquerade judges, the climbing
spire, the fortune-teller and the Hall of Old Fears). 44x32 squares of 5 ft. Marks named "token:<shop>" place the shop tokens."""
import math
from bm import Map
from kit import *

ASSETS = "../../assets/scenes"; OUTD = "out"
W, H = 44, 32
m = Map(W, H, G=100, Q=4, seed=23)

# ---- ground: packed earth under worn cobbles ----
n = m.noise(6, 4, 2)
for i, c in enumerate((118, 106, 90)): m.col[..., i] = c + (n - 0.5) * 26
m.cobbles([(0, 0), (W, 0), (W, H), (0, H)], col=(132, 124, 112), size=0.42, seed=4)
# the fountain's paved ring
m.flagstones(19.5, 10.5, 9, 9, (146, 140, 128), bw=1.0, bh=0.7, seed=8)

# ---- the edges: houses and their roofs, with streets out of the square ----
ROOFS = [(150, 74, 56), (120, 84, 60), (96, 92, 98), (140, 96, 64)]
def roof_row(segs, horiz):
    for i, (a, b, x, y, t) in enumerate(segs):
        col = m.jit(ROOFS[i % len(ROOFS)], 10)
        if horiz: m.roof(a, y, b - a, t, col, ridge='h', chimney=i % 2 == 0)
        else: m.roof(x, a, t, b - a, col, ridge='v', chimney=i % 2 == 1)
roof_row([(0, 6.5, 0, 0, 1.6), (9.5, 14.2, 0, 0, 1.6), (14.2, 19.5, 0, 0, 1.6), (24.5, 29.2, 0, 0, 1.6), (29.2, 32, 0, 0, 1.6)], horiz=False)            # west, street at y 6.5-9.5
roof_row([(0, 10, 42.4, 0, 1.6), (10, 15, 42.4, 0, 1.6), (15, 19.5, 42.4, 0, 1.6), (23.5, 28.5, 42.4, 0, 1.6), (28.5, 32, 42.4, 0, 1.6)], horiz=False)        # east, street at y 19.5-23.5
roof_row([(1.6, 8, 0, 30.4, 1.6), (8, 14, 0, 30.4, 1.6), (17.5, 24, 0, 30.4, 1.6), (34, 42.4, 0, 30.4, 1.6)], horiz=True)              # south, street at x 14-17.5
for (a, b) in [(0, 6.5), (9.5, 19.5), (24.5, 32)]: m.wall((1.6, a), (1.6, b))
for (a, b) in [(9, 19.5), (23.5, 32)]: m.wall((42.4, a), (42.4, b))
for (a, b) in [(1.6, 14), (17.5, 24), (34, 42.4)]: m.wall((a, 30.4), (b, 30.4))
# the west alley at y 19.5-24.5 and the south-east gap at x 24-34 are the crier's stage's back and an open lane
m.roof(0, 19.5, 1.6, 5, (110, 90, 70), ridge='v', chimney=False); m.wall((1.6, 19.5), (1.6, 24.5))

# ---- the north row: the smith, the jeweler, the apothecary and the Watch post ----
def shopfront(x, y, w, h, floor, awn, label, label_col=(240, 232, 210)):
    m.roof(x - 0.3, y - 1.0, w + 0.6, 1.1, m.jit((126, 80, 58), 8), ridge='h', chimney=False)     # the building behind
    m.floor_boards(x, y, w, h, floor, horiz=False)
    for a, b in [((x, y), (x, y + h)), ((x + w, y), (x + w, y + h)), ((x, y), (x + w, y))]: m.wall_stroke(a, b); m.wall(a, b)
    # striped awning over the open front
    for k in range(int(w / 0.8)):
        xx = x + k * 0.8
        m.poly(m.rect(xx, y + h - 0.2, 0.8, 0.7), awn if k % 2 == 0 else (232, 220, 192), lw=0.03, shadow=0.15, ctx=m.t)
    m.line([(x, y + h + 0.5), (x + w, y + h + 0.5)], (60, 40, 28), 0.05, ctx=m.t)
    text(m, x + w / 2, y + h + 0.95, label, 0.42, label_col)

# the smith (x 1.6-12, y 1-8): forge, anvil, quench barrel, weapon and armor racks, the Uncommon rack
shopfront(2, 1, 10, 6.8, (110, 92, 74), (60, 60, 66), "The Smith")
m.poly(m.rect(2.4, 1.4, 2.8, 2.0), (96, 86, 80), lw=0.05, shadow=0.2); m.circle(3.8, 2.4, 0.7, (40, 30, 26), shadow=0)
m.flames(3.8, 2.4, 0.45); m.light("Forge", 3.8, 2.4, 10, 25, "#ff8a3a", alpha=0.35, anim="torch", speed=3, intensity=3)
m.poly([(6.0, 2.6), (7.4, 2.6), (7.2, 3.1), (6.9, 3.1), (6.9, 3.5), (6.5, 3.5), (6.5, 3.1), (6.2, 3.1)], (88, 88, 96), lw=0.04, shadow=0.15)   # anvil
m.barrel(5.6, 4.4, col=(90, 110, 130))
for i in range(5): m.plank(8.6 + 0.6 * i, 1.6, 1.0, a=math.pi / 2, w=0.1, col=(170, 170, 180))      # weapon rack
m.plank(9.8, 1.25, 3.4, a=0, w=0.18, col=(90, 64, 40))
for i, c in enumerate([(150, 150, 160), (112, 84, 56), (168, 168, 176)]):                            # armor stands
    m.circle(8.8 + 1.2 * i, 3.6, 0.42, c, lw=0.04, shadow=0.15); m.circle(8.8 + 1.2 * i, 3.6, 0.16, (60, 50, 40), outline=None, shadow=0)
m.poly(m.rect(3.0, 5.6, 7.0, 0.9), (98, 70, 44), lw=0.05, shadow=0.2)                               # counter: the Uncommon rack
for i, c in enumerate([(168, 168, 178), (190, 140, 70), (200, 200, 210), (120, 160, 190), (170, 120, 200)]):
    m.plank(3.6 + 1.3 * i, 6.05, 0.9, a=0.15 * (i - 2), w=0.12, col=c)
text(m, 6.5, 5.25, "Uncommon rack", 0.26)

# the jeweler (x 14-21, y 1-7): display cases
shopfront(14, 1, 7, 5.8, (128, 96, 70), (64, 92, 140), "The Jeweler")
for cx in (15.8, 19.2):
    m.poly(m.rect(cx - 1.1, 2.0, 2.2, 1.1), (90, 62, 40), lw=0.05, shadow=0.15)
    m.poly(m.rect(cx - 0.95, 2.12, 1.9, 0.86), (170, 210, 220), lw=0.03, shadow=0, alpha=0.6)
    for k, c in enumerate([(200, 60, 60), (240, 210, 90), (120, 200, 230), (150, 90, 200), (90, 190, 120)]):
        m.circle(cx - 0.7 + 0.35 * k, 2.55, 0.08, c, lw=0.015, shadow=0)
m.poly(m.rect(15, 4.6, 5, 0.8), (90, 62, 40), lw=0.05, shadow=0.2)
m.circle(17.5, 5.0, 0.16, (240, 210, 90), lw=0.02, shadow=0); m.circle(16.4, 5.0, 0.12, (120, 200, 230), lw=0.02, shadow=0)

# the apothecary (x 23-31, y 1-7): shelves of bottles and a workbench
shopfront(23, 1, 8, 5.8, (118, 100, 72), (70, 120, 72), "The Apothecary")
m.plank(27, 1.35, 7.4, a=0, w=0.4, col=(96, 68, 42))
for k in range(18):
    c = [(190, 60, 50), (60, 110, 180), (90, 160, 90), (200, 170, 70)][k % 4]
    m.circle(23.6 + 0.4 * k, 1.35, 0.12, c, lw=0.015, shadow=0)
m.poly(m.rect(24, 2.6, 2.0, 1.2), (110, 80, 52), lw=0.04, shadow=0.15)
for k in range(4): m.circle(24.4 + 0.4 * k, 3.2, 0.13, (200, 200, 190), lw=0.02, shadow=0)
m.poly(m.rect(24, 4.6, 6, 0.8), (96, 68, 42), lw=0.05, shadow=0.2)
for k, c in enumerate([(190, 60, 50), (190, 60, 50), (60, 110, 180), (60, 110, 180), (230, 90, 70), (70, 140, 220)]):
    m.circle(24.6 + 0.9 * k, 5.0, 0.15 if k < 4 else 0.2, c, lw=0.02, shadow=0)
m.barrel(30.2, 2.6); m.crate(29.2, 3.4, 0.8)

# the Watch post (x 33-42.4, y 1-9): a stone guardhouse with a door, the quartermaster's table and racks
m.roof(32.7, 0, 10, 1.1, (96, 92, 98), ridge='h', chimney=True)
m.flagstones(33, 1, 9.4, 8, (120, 116, 110), bw=1.0, bh=0.8, seed=11)
for a, b in [((33, 1), (33, 9)), ((42.4, 1), (42.4, 9)), ((33, 1), (42.4, 1)), ((33, 9), (36.8, 9)), ((38.2, 9), (42.4, 9))]:
    m.wall_stroke(a, b, col=(110, 106, 100), lw=0.34)
m.room(33, 1, 9.4, 8, doors=[('s', 3.8, 1.4)])
m.poly(m.rect(36, 3.4, 3.4, 1.0), (92, 66, 42), lw=0.05, shadow=0.2)                                  # quartermaster's table
m.circle(37.7, 2.7, 0.3, (100, 76, 50), shadow=0.1)
m.poly(m.rect(34.8, 1.4, 0.5, 2.6), (90, 64, 40), lw=0.04, shadow=0.1)                                # spear rack
for k in range(5): m.line([(35.05, 1.5 + 0.5 * k), (34.0, 1.5 + 0.5 * k)], (180, 180, 186), 0.05)
for k in range(3): m.circle(40.8, 2.2 + 1.1 * k, 0.45, (58, 90, 138), lw=0.05, shadow=0.15)          # Watch shields
m.crate(34.4, 7.6); m.crate(35.4, 7.9, 0.8); m.barrel(41.4, 7.6)
for x in (36.2, 38.8): banner(m, x, 9.25, (58, 90, 138), a=math.pi / 2)
text(m, 37.5, 10.15, "The Watch", 0.42)

# ---- the market stalls (west) ----
def stall(x, y, w, h, awn, goods, label):
    m.poly(m.rect(x, y, w, h * 0.55), awn, lw=0.05, shadow=0.3)
    for k in range(int(w / 0.7)):
        if k % 2: m.poly(m.rect(x + k * 0.7, y, 0.7, h * 0.55), (232, 220, 192), outline=None, shadow=0)
    m.poly(m.rect(x, y, w, h * 0.55), awn, lw=0.05, shadow=0, alpha=0.0)
    m.poly(m.rect(x + 0.2, y + h * 0.55, w - 0.4, h * 0.3), (110, 80, 52), lw=0.04, shadow=0.15)       # counter
    for k, g in enumerate(goods):
        gx = x + 0.6 + k * (w - 1.2) / max(1, len(goods) - 1)
        g(gx, y + h * 0.7)
    text(m, x + w / 2, y + h + 0.25, label, 0.3)

def blade(gx, gy): m.plank(gx, gy, 0.8, a=0.3, w=0.1, col=(180, 180, 190))
def plate(gx, gy): m.circle(gx, gy, 0.22, (150, 150, 160), lw=0.03, shadow=0)
def gem(gx, gy): m.circle(gx, gy, 0.14, (150, 100, 210), lw=0.02, shadow=0)
def rod(gx, gy): m.plank(gx, gy, 0.7, a=-0.5, w=0.08, col=(140, 100, 60))
def arrows(gx, gy):
    for k in range(3): m.plank(gx + 0.12 * k, gy, 0.7, a=math.pi / 2, w=0.04, col=(160, 130, 90))
def sack(gx, gy): m.circle(gx, gy, 0.2, (176, 150, 110), lw=0.03, shadow=0)
def disc(gx, gy): m.circle(gx, gy, 0.18, (210, 180, 90), lw=0.03, shadow=0)

STALLS = [(2.6, 11.5, "Weapons", (150, 52, 44), [blade, blade, blade, blade]),
          (7.6, 11.5, "Armor", (58, 84, 140), [plate, plate, plate]),
          (12.6, 11.5, "Foci and Shrouds", (120, 70, 120), [rod, gem, rod, gem]),
          (2.6, 17.0, "Icons", (172, 148, 70), [disc, disc, disc]),
          (7.6, 17.0, "Fletcher", (70, 120, 72), [arrows, arrows, arrows]),
          (12.6, 17.0, "Goods", (150, 96, 60), [sack, sack, sack, sack])]
for x, y, label, col, goods in STALLS: stall(x, y, 4.2, 2.8, col, goods, label)
for x, y in [(2.4, 15.3), (6.9, 15.6), (11.8, 15.2), (16.6, 15.6), (4.8, 20.8), (14.6, 20.7)]: m.crate(x, y, 0.8)
for x, y in [(7.1, 10.8), (12.1, 21.1)]: m.barrel(x, y)

# ---- the fountain ----
m.circle(24, 15, 3.2, (150, 144, 134), lw=0.08, shadow=0.3)
m.circle(24, 15, 2.8, (70, 120, 150), lw=0.05, shadow=0)
for r, a in [(2.2, 0.0), (1.7, 0.35)]: m.circle(24, 15, r, (90, 140, 170), outline=None, shadow=0, alpha=a or 0.4)
m.circle(24, 15, 0.9, (150, 144, 134), lw=0.06, shadow=0.2)
m.circle(24, 15, 0.55, (176, 168, 150), lw=0.05, shadow=0.15, ctx=m.t)     # the statue's plinth
text(m, 24, 19.0, "Fountain", 0.3)
for a in range(8):
    x, y = 24 + 4.0 * math.cos(a * math.pi / 4 + 0.39), 15 + 4.0 * math.sin(a * math.pi / 4 + 0.39)
    if a % 2: lamp_post(m, x, y)

# ---- the shooting gallery (east) ----
m.poly(m.rect(33, 11.2, 9.2, 7.6), (126, 100, 70), lw=0.05, shadow=0.1, alpha=0.55)
m.poly(m.rect(33, 11.2, 0.9, 7.6), (98, 70, 44), lw=0.05, shadow=0.25)                                 # the counter
for k in range(4): m.circle(33.45, 12.2 + 1.8 * k, 0.15, (160, 130, 90), lw=0.02, shadow=0)
for k in range(4):
    ty = 12.2 + 1.8 * k
    for r, c in [(0.55, (236, 226, 200)), (0.4, (176, 52, 44)), (0.25, (236, 226, 200)), (0.1, (176, 52, 44))]: m.circle(41.4, ty, r, c, lw=0.02, shadow=0.1 if r > 0.5 else 0)
    m.line([(34.2, ty), (40.6, ty)], (236, 232, 220), 0.03, alpha=0.4)
m.plank(41.9, 15, 7.4, a=math.pi / 2, w=0.3, col=(96, 68, 42))
text(m, 37.6, 19.3, "Shooting Gallery", 0.36)

# ---- the south: festival activities ----
# the Breaking Post (damage): an iron-banded post on a stone footing, splinters around it
m.circle(4.4, 24.0, 0.9, (120, 114, 104), lw=0.05, shadow=0.2)
m.circle(4.4, 24.0, 0.55, (104, 76, 48), lw=0.06, shadow=0.35, ctx=m.t)
for r in (0.42, 0.28): m.circle(4.4, 24.0, r, (70, 70, 78), outline=None, shadow=0, ctx=m.t, alpha=0.0)
m.circle(4.4, 24.0, 0.48, (70, 70, 78), outline=(40, 40, 44), lw=0.06, shadow=0, ctx=m.t, alpha=0.0)
for k in range(7): m.plank(4.4 + 1.2 * math.cos(k * 0.9), 24.0 + 1.2 * math.sin(k * 0.9), 0.35, w=0.07, col=(150, 112, 70))
text(m, 4.4, 25.45, "The Breaking Post", 0.28)
# the Lantern Hunt booth (spot): a stall hung with paper lanterns; the hunt itself runs through the old quarter
m.poly(m.rect(2.4, 26.8, 4.2, 1.0), (110, 80, 52), lw=0.05, shadow=0.2)
for k in range(5):
    lx = 2.8 + 0.85 * k
    m.circle(lx, 27.3, 0.22, (236, 160, 70), lw=0.03, shadow=0, ctx=m.t); m.glow_at(lx, 27.3, 0.6, (255, 190, 100), 0.25)
m.line([(2.4, 26.75), (6.6, 26.75)], (80, 60, 40), 0.04, ctx=m.t)
text(m, 4.5, 28.3, "The Lantern Hunt", 0.28)
# the hedge maze (stealth)
HX, HY, HW, HH = 8.0, 22.6, 7.4, 5.4
m.poly(m.rect(HX, HY, HW, HH), (92, 120, 70), outline=None, shadow=0)
def hedge(a, b): m.line([a, b], (40, 70, 34), 0.5); m.line([a, b], (62, 98, 48), 0.36)
for seg in [((HX, HY), (HX + HW, HY)), ((HX, HY + HH), (HX + 3.0, HY + HH)), ((HX + 4.4, HY + HH), (HX + HW, HY + HH)), ((HX, HY), (HX, HY + HH)), ((HX + HW, HY), (HX + HW, HY + HH)),
            ((HX + 1.4, HY + 1.2), (HX + 6.0, HY + 1.2)), ((HX + 1.4, HY + 1.2), (HX + 1.4, HY + 4.2)), ((HX + 2.8, HY + 2.4), (HX + 2.8, HY + HH)),
            ((HX + 4.2, HY + 2.4), (HX + 6.0, HY + 2.4)), ((HX + 6.0, HY + 1.2), (HX + 6.0, HY + 4.2)), ((HX + 4.2, HY + 3.6), (HX + 4.2, HY + 4.4)),
            ((HX + 2.8, HY + 3.6), (HX + 4.2, HY + 3.6))]:
    hedge(*seg)
m.circle(HX + 4.9, HY + 3.1, 0.25, (200, 180, 120), lw=0.03, shadow=0)
text(m, HX + HW / 2, HY - 0.35, "Hedge Maze", 0.3)

# the bell snatch: a bell hung from a frame
for x in (18.0, 20.6): m.circle(x, 23.0, 0.16, (80, 58, 36), shadow=0.2)
m.plank(19.3, 23.0, 2.8, a=0, w=0.16, col=(98, 70, 44)); m.circle(19.3, 23.0, 0.32, (200, 170, 70), lw=0.04, shadow=0, ctx=m.t)
text(m, 19.3, 23.85, "Bell Snatch", 0.3)
# the crier's stage
m.poly(m.rect(18.2, 26.6, 8.6, 3.6), (120, 88, 56), lw=0.07, shadow=0.4)
m.floor_boards(18.4, 26.8, 8.2, 3.2, (136, 100, 64), horiz=False)
m.poly(m.rect(21.4, 25.8, 2.2, 0.8), (110, 80, 52), lw=0.04, shadow=0.15)                            # steps
for x in (18.6, 26.4): banner(m, x, 26.5, (128, 34, 40), a=-math.pi / 2)
text(m, 22.5, 28.4, "The Crier's Stage", 0.42)
crowd(m, 18.2, 22.2 + 2.2, 8.6, 1.3, 16, seed=5)
# the masquerade: the judges' table
m.poly(m.rect(28.2, 22.6, 3.0, 1.0), (60, 40, 70), lw=0.05, shadow=0.25)
for k in range(3): m.circle(28.7 + 1.0 * k, 22.2, 0.28, (90, 64, 40), lw=0.04, shadow=0.12)
for k, c in enumerate([(236, 226, 200), (176, 52, 44), (200, 170, 70)]): m.circle(28.7 + 1.0 * k, 23.1, 0.16, c, lw=0.02, shadow=0)
text(m, 29.7, 24.15, "Masquerade Judges", 0.28)
# the climbing spire: a greased pole in a ring of straw
m.circle(34.2, 21.4, 1.3, (196, 170, 96), lw=0.04, shadow=0.1, alpha=0.8)
m.circle(34.2, 21.4, 0.22, (120, 84, 50), lw=0.04, shadow=0.35, ctx=m.t)
for k, c in enumerate([(176, 52, 44), (58, 84, 140), (200, 170, 70), (70, 120, 72)]):
    a = k * math.pi / 2 + 0.4; m.line([(34.2, 21.4), (34.2 + 1.6 * math.cos(a), 21.4 + 1.6 * math.sin(a))], c, 0.06, ctx=m.t)
text(m, 34.2, 23.2, "Climbing Spire", 0.28)
# the fortune-teller's tent
tent(m, 29.4, 26.4, 3.4, 3.0, (96, 52, 120), (200, 170, 80))
text(m, 31.1, 29.85, "Fortune-Teller", 0.28)
# the Hall of Old Fears
tent(m, 35.6, 24.6, 6.4, 5.2, (40, 36, 44), (90, 30, 30))
text(m, 38.8, 29.95, "Hall of Old Fears", 0.3)

# ---- the Barrage (protection): ball-throwers on a platform, a chalk circle to stand in ----
m.poly(m.rect(27.8, 11.4, 3.8, 1.3), (120, 88, 56), lw=0.06, shadow=0.35)
for k in range(3): m.circle(28.4 + 1.3 * k, 12.05, 0.28, (176, 150, 110), lw=0.03, shadow=0.1)
m.barrel(31.2, 13.2, col=(120, 84, 50)); m.crate(28.1, 13.3, 0.7)
for k in range(9): m.circle(28.6 + 0.35 * (k % 3), 13.6 + 0.3 * (k // 3), 0.1, (200, 70, 60), lw=0.015, shadow=0)
m.line([(29.7, 12.8), (29.7, 16.6)], (236, 232, 220), 0.04, alpha=0.4)
m.circle(29.7, 17.3, 0.7, (236, 232, 220), outline=None, shadow=0, alpha=0.18)
m.circle(29.7, 17.3, 0.7, (236, 232, 220), outline=(236, 232, 220), lw=0.07, shadow=0, alpha=0.0)
text(m, 29.7, 18.4, "The Barrage", 0.3)

# ---- dressing: banners, lamps, a light crowd ----
for x in range(4, 42, 5): banner(m, x, 9.9, [(58, 84, 140), (176, 60, 48), (70, 120, 72), (176, 140, 54)][(x // 5) % 4])
for x, y in [(18.5, 10.5), (32.2, 10.6), (18.5, 20.5), (29.5, 20.5), (16.8, 25.0)]: lamp_post(m, x, y)
crowd(m, 17.6, 9.4, 13, 0.8, 10, seed=7)
crowd(m, 2.2, 14.6, 15, 1.2, 14, seed=8)

# ---- Foundry data ----
REG = [("The Smith", "shop", [(2, 1), (12, 1), (12, 8.3), (2, 8.3)]),
       ("The Jeweler", "shop", [(14, 1), (21, 1), (21, 7.3), (14, 7.3)]),
       ("The Apothecary", "shop", [(23, 1), (31, 1), (31, 7.3), (23, 7.3)]),
       ("The Watch post", "shop", [(33, 1), (42.4, 1), (42.4, 9), (33, 9)]),
       ("The market stalls", "shop", [(2.4, 11.2), (17, 11.2), (17, 20.4), (2.4, 20.4)]),
       ("Shooting Gallery", "activity", [(33, 11.2), (42.2, 11.2), (42.2, 18.8), (33, 18.8)]),
       ("The Barrage", "activity", [(27.6, 11.2), (31.8, 11.2), (31.8, 18.2), (27.6, 18.2)]),
       ("The Breaking Post", "activity", [(2.2, 22.6), (6.6, 22.6), (6.6, 25.6), (2.2, 25.6)]),
       ("The Lantern Hunt", "activity", [(2.2, 26.4), (6.8, 26.4), (6.8, 28.6), (2.2, 28.6)]),
       ("Hedge Maze", "activity", [(8.0, 22.6), (15.4, 22.6), (15.4, 28.0), (8.0, 28.0)]),
       ("Bell Snatch", "activity", [(17.4, 22.2), (21.2, 22.2), (21.2, 23.6), (17.4, 23.6)]),
       ("The Crier's Stage", "activity", [(18.2, 25.8), (26.8, 25.8), (26.8, 30.2), (18.2, 30.2)]),
       ("Masquerade", "activity", [(27.8, 21.6), (31.6, 21.6), (31.6, 23.8), (27.8, 23.8)]),
       ("Climbing Spire", "activity", [(32.9, 20.1), (35.5, 20.1), (35.5, 22.7), (32.9, 22.7)]),
       ("Fortune-Teller", "story", [(29.4, 26.4), (32.8, 26.4), (32.8, 29.4), (29.4, 29.4)]),
       ("Hall of Old Fears", "activity", [(35.6, 24.6), (42.0, 24.6), (42.0, 29.8), (35.6, 29.8)])]
# The festival activities' clickable markers (scripts/festival.mjs STATIONS must match), and where a trial puts the character.
STATIONS = [("spot", 6.0, 29.2), ("stealth", 11.7, 21.6), ("deception", 32.2, 22.7), ("persuasion", 26.0, 25.3), ("initiative", 21.9, 22.9),
            ("athletics", 36.1, 21.4), ("accuracy", 32.4, 13.4), ("damage", 6.2, 22.4), ("protection", 31.3, 18.9), ("fear", 38.8, 23.9)]
for key, x, y in STATIONS: m.marks.append({"name": f"station:{key}", "x": x, "y": y})
m.marks += [{"name": "trial:damage-post", "x": 4.4, "y": 24.0}, {"name": "trial:damage-stand", "x": 5.6, "y": 24.0},
            {"name": "trial:protection-stand", "x": 29.7, "y": 17.3}]
for name, kind, poly in REG: m.region(name, kind, [poly])
for key, x, y in [("market", 9.7, 15.9), ("smith", 8.3, 4.75), ("jeweler", 17.5, 4.0), ("apothecary", 27, 4.0), ("watch", 37.7, 5.0)]:
    m.marks.append({"name": f"token:{key}", "x": x, "y": y})
finish(m, "festival-market", OUTD, ASSETS)
