"""Festival Market shop tokens in the pinned monster-token style (make.py's frame), with a market-gold ring and no tier pips."""
import cairosvg
import make
from make import token, INK, ACC
make.ARCH["shop"] = ("#c9a45c", "#6a5224", "#2a2418")
OUT = "../../assets/tokens"
S = {}
# The festival market: a striped stall awning over a counter
S["market"] = f'''<path d="M128,196 L384,196 L404,248 L108,248 Z" fill="#b0423a"/>
<path d="M164,196 L150,248 M210,196 L204,248 M256,196 L256,248 M302,196 L308,248 M348,196 L362,248" stroke="{INK}" stroke-width="16"/>
<path d="M128,196 L384,196 L404,248 L108,248 Z" fill="none"/>
<path d="M108,248 Q128,272 148,248 Q168,272 188,248 Q208,272 228,248 Q248,272 268,248 Q288,272 308,248 Q328,272 348,248 Q368,272 388,248 Q396,262 404,248" fill="#b0423a"/>
<rect x="140" y="300" width="232" height="66" rx="6" fill="#8a6a44"/>
<path d="M152,196 L152,300 M360,196 L360,300" stroke="#5a3d24" stroke-width="12"/>
<circle cx="196" cy="290" r="18" fill="{ACC}"/><rect x="236" y="270" width="40" height="30" rx="5" fill="#cfe7ef"/><circle cx="316" cy="288" r="20" fill="#7a9a4a"/>'''
# The smith: anvil and hammer
S["smith"] = f'''<path d="M150,214 L362,214 Q362,250 320,262 L300,262 L300,302 L330,330 L182,330 L212,302 L212,262 Q160,256 150,214 Z" fill="#6a6a74"/>
<path d="M150,214 L120,214 Q132,236 170,240" fill="#6a6a74"/>
<rect x="166" y="330" width="180" height="40" rx="6" fill="#5a3d24"/>
<g transform="rotate(-35 300 150)"><rect x="290" y="120" width="20" height="130" rx="6" fill="#8a6a44"/><rect x="258" y="96" width="84" height="40" rx="6" fill="{INK}"/></g>
<path d="M196,190 l-14,-24 M226,184 l0,-28 M168,200 l-26,-12" stroke="#f2b84a" stroke-width="8"/>'''
# The jeweler: a cut gem
S["jeweler"] = f'''<path d="M256,382 L132,212 L186,150 L326,150 L380,212 Z" fill="#7fc4d8"/>
<path d="M132,212 L380,212 M186,150 L222,212 L256,382 L290,212 L326,150 M222,212 L256,150 L290,212" fill="none" stroke="#120e0b" stroke-width="6"/>
<path d="M186,150 L222,212 L132,212 Z" fill="#b8e4f0"/><path d="M256,150 L290,212 L222,212 Z" fill="#e4f6fb"/>
<circle cx="366" cy="132" r="10" fill="{ACC}"/><circle cx="146" cy="330" r="8" fill="{ACC}"/>'''
# The apothecary: two corked bottles
S["apothecary"] = f'''<path d="M170,196 L210,196 L210,236 Q262,262 252,320 Q244,380 190,380 Q136,380 128,320 Q118,262 170,236 Z" fill="#b0423a"/>
<rect x="166" y="170" width="48" height="30" rx="6" fill="#8a6a44"/>
<path d="M300,150 L332,150 L332,250 Q384,270 380,330 Q376,382 316,382 Q256,382 252,330 Q248,270 300,250 Z" fill="#3f8fb0"/>
<rect x="296" y="124" width="40" height="30" rx="6" fill="#8a6a44"/>
<path d="M150,310 Q190,296 232,310 M272,312 Q316,296 362,312" fill="none" stroke="{INK}" stroke-width="6"/>'''
# The Watch quartermaster: a shield over a crossed spear and key
S["watch"] = f'''<g transform="rotate(-40 256 256)"><rect x="246" y="96" width="20" height="320" rx="6" fill="#8a6a44"/><path d="M256,70 L280,120 L232,120 Z" fill="{INK}"/></g>
<path d="M256,144 L352,176 Q352,302 256,364 Q160,302 160,176 Z" fill="#3a5a8a"/>
<path d="M196,262 L256,214 L316,262 M196,312 L256,264 L316,312" fill="none" stroke="{ACC}" stroke-width="16"/>
<path d="M256,144 L352,176 Q352,302 256,364 Q160,302 160,176 Z" fill="none"/>'''
for k, sym in S.items():
    svg = token("shop", 0, sym)
    cairosvg.svg2png(bytestring=svg.encode(), write_to=f"{OUT}/shop_{k}.png", output_width=512, output_height=512)
    print(k)

# The Breaking Post (the festival's damage activity): an iron-banded post on a stone footing
POST = f'''<ellipse cx="256" cy="372" rx="120" ry="34" fill="#7a7468"/>
<rect x="206" y="118" width="100" height="254" rx="14" fill="#8a6a44"/>
<path d="M226,140 L226,350 M256,132 L256,356 M286,140 L286,350" stroke="#5a3d24" stroke-width="5"/>
<rect x="194" y="168" width="124" height="26" rx="6" fill="#6a6a74"/><rect x="194" y="292" width="124" height="26" rx="6" fill="#6a6a74"/>
<path d="M330,150 l40,-24 M336,196 l46,-6 M178,170 l-44,-18 M172,214 l-46,4" stroke="{ACC}" stroke-width="9"/>'''
cairosvg.svg2png(bytestring=token("shop", 0, POST).encode(), write_to=f"{OUT}/festival_post.png", output_width=512, output_height=512)
print("post")
