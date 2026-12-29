"""يولّد أيقونة منبري وغلافه بصيغة SVG. التحويل إلى PNG يتم بالمتصفح."""
import math, os
here = os.path.dirname(os.path.abspath(__file__))
def star(cx, cy, R, k=.765):
    return ' '.join(f'{cx+r*math.sin(math.radians(i*22.5)):.1f},{cy-r*math.cos(math.radians(i*22.5)):.1f}' for i in range(16) for r in [R if i % 2 == 0 else R*k])
DEFS = f'''<defs><linearGradient id="bg" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a8d92"/><stop offset="1" stop-color="#124f8a"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe09a"/><stop offset="1" stop-color="#eda92c"/></linearGradient>
<linearGradient id="dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe6a8"/><stop offset="1" stop-color="#e9a52a"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff3cf" stop-opacity=".5"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient>
<pattern id="lat" width="128" height="128" patternUnits="userSpaceOnUse"><g fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3"><polygon points="{star(64,64,64)}"/><polygon points="{star(64,64,28)}"/></g></pattern></defs>'''
INK = '#0c3f63'
rail = ''.join(f'<path d="M{470+40*i} {452+40*i}V{562+40*i}" stroke="#ffd67c" stroke-width="9"/>' for i in range(0, 7))
MINBAR = f'''<g stroke-linejoin="round" stroke-linecap="round">
<rect x="250" y="800" width="560" height="26" rx="8" fill="#ffe9ae"/>
{rail}
<polygon points="290,800 290,520 490,520 490,560 {' '.join(f'{490+40*i},{520+40*i} {490+40*i},{560+40*i}' for i in range(1,6))} 730,760 730,800" fill="url(#gold)"/>
<path d="M455 437L738 720" stroke="#fff0c4" stroke-width="20" fill="none"/>
<path d="M335 800V690Q335 640 375 612Q415 640 415 690V800Z" fill="{INK}"/>
<polygon points="{star(505,706,50)}" fill="{INK}"/><polygon points="{star(505,706,22)}" fill="#ffe09a"/>
<path d="M308 520V345M442 520V345" stroke="#fff0c4" stroke-width="20"/>
<path d="M318 520V430Q318 380 375 352Q432 380 432 430V520Z" fill="{INK}" fill-opacity=".45"/>
<rect x="290" y="468" width="170" height="54" rx="6" fill="url(#gold)"/><path d="M318 480V512M346 480V512M375 480V512M404 480V512M432 480V512" stroke="{INK}" stroke-width="8"/>
<rect x="272" y="322" width="206" height="28" rx="8" fill="#fff0c4"/>
<path d="M294 322C268 262 330 238 375 176C420 238 482 262 456 322Z" fill="url(#dome)"/>
<path d="M375 178V150" stroke="#ffe9ae" stroke-width="9"/><path d="M388 104A24 24 0 1 0 398 134A19 19 0 1 1 388 104Z" fill="#ffe9ae"/>
<path d="M716 800V640Q716 602 750 576Q784 602 784 640V800H760V646Q760 626 750 618Q740 626 740 646V800Z" fill="url(#gold)"/><circle cx="750" cy="560" r="12" fill="#ffe9ae"/>
</g>'''
def bg(w, h, r=0): return f'<rect width="{w}" height="{h}" rx="{r}" fill="url(#bg)"/><rect width="{w}" height="{h}" rx="{r}" fill="url(#lat)"/>'
icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">{DEFS}{bg(1024,1024)}<circle cx="520" cy="480" r="470" fill="url(#glow)"/><g transform="translate(512 522) scale(1.2) translate(-530 -466)">{MINBAR}</g></svg>'
cover = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">{DEFS}{bg(1200,630)}<circle cx="300" cy="310" r="330" fill="url(#glow)"/><g transform="translate(-55 -40) scale(.7)">{MINBAR}</g><rect y="618" width="1200" height="12" fill="#f2b83c"/>
<g font-family="Almarai,'Noto Sans Arabic','Noto Kufi Arabic',sans-serif" fill="#fff" text-anchor="middle" direction="rtl"><text x="850" y="300" font-size="150" font-weight="800">منبري</text><text x="850" y="450" font-size="42" font-weight="700" fill="#ffe9ae">برنامج إدارة مشاريع المبلّغ</text></g></svg>'''
open(f'{here}/icon.svg', 'w', encoding='utf-8').write(icon)
open(f'{here}/cover.svg', 'w', encoding='utf-8').write(cover)
