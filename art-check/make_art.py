import os, math
OUT = os.path.expanduser('~/tcit419/src/art')
INK = '#24323b'
S = f'stroke="{INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'
def svg(body, vb=120):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb} {vb}">{body}</svg>\n'
def sh(cx=60, cy=106, rx=38, ry=6):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{INK}" opacity=".12"/>'
def eye(x, y, r=4):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/><circle cx="{x-r*0.35:.1f}" cy="{y-r*0.4:.1f}" r="{r*0.38:.1f}" fill="#fff"/>'
A = {}

A['grass'] = sh(60,104,42,7) + f'''<g {S}>
<path d="M34 102 C30 82 22 66 10 56 C28 62 40 78 46 102 Z" fill="#2f7a3a"/>
<path d="M86 102 C90 82 98 66 110 56 C92 62 80 78 74 102 Z" fill="#2f7a3a"/>
<path d="M42 102 C40 76 34 50 24 30 C46 48 54 74 56 102 Z" fill="#3f9d4a"/>
<path d="M78 102 C80 76 86 50 96 32 C74 50 66 74 64 102 Z" fill="#3f9d4a"/>
<path d="M50 102 C52 72 56 42 62 14 C70 42 72 72 70 102 Z" fill="#6cc24a"/>
<path d="M28 102 L92 102" fill="none"/></g>
<g fill="none" stroke="#b6e68a" stroke-width="2.5" stroke-linecap="round" opacity=".9">
<path d="M61 30 C59 50 58 70 58 94"/><path d="M33 42 C40 56 45 72 47 92"/><path d="M89 44 C83 58 77 74 74 92"/></g>'''

def wheat():
    def ear(x, y, a):
        g = f'<g transform="translate({x} {y}) rotate({a})">'
        aw = ''
        gr = ''
        for i in range(4):
            yy = 11 + i*7
            aw += f'<path d="M-5 {yy-3} L-14 {yy-16}"/><path d="M5 {yy-3} L14 {yy-16}"/>'
        g += f'<g fill="none" stroke="#c8994a" stroke-width="1.6" stroke-linecap="round">{aw}<path d="M0 -2 L0 -14"/></g>'
        g += f'<g stroke="{INK}" stroke-width="2.4" stroke-linejoin="round">'
        for i in range(4):
            yy = 11 + i*7
            g += f'<ellipse cx="-4.6" cy="{yy}" rx="4.4" ry="6.6" transform="rotate(-26 -4.6 {yy})" fill="#f2c14e"/>'
            g += f'<ellipse cx="4.6" cy="{yy}" rx="4.4" ry="6.6" transform="rotate(26 4.6 {yy})" fill="#e0a83a"/>'
        g += '<ellipse cx="0" cy="3" rx="4.2" ry="6.6" fill="#f6d06a"/></g></g>'
        return g
    b = sh(60,105,30,6)
    b += f'''<g {S} fill="none"><path d="M58 104 C56 86 52 72 49 60" stroke="#24323b" stroke-width="6"/><path d="M62 104 C64 86 68 72 71 60" stroke-width="6"/><path d="M60 104 L60 52" stroke-width="6"/></g>
<g fill="none" stroke-linecap="round"><path d="M58 104 C56 86 52 72 49 60" stroke="#e0a83a" stroke-width="2.5"/><path d="M62 104 C64 86 68 72 71 60" stroke="#e0a83a" stroke-width="2.5"/><path d="M60 104 L60 52" stroke="#f2c14e" stroke-width="2.5"/></g>
<g {S}><path d="M59 92 C48 86 40 78 36 70 C46 72 54 80 59 88 Z" fill="#6cc24a"/><path d="M61 84 C72 80 80 72 84 64 C74 66 66 72 61 80 Z" fill="#3f9d4a"/></g>'''
    b += ear(38, 26, -18) + ear(82, 26, 18) + ear(60, 16, 0)
    return b
A['wheat'] = wheat()

def palm():
    frL = [('M60 40 C46 28 24 30 6 48 C26 40 44 42 60 45 Z', '#2f7a3a'),
           ('M60 40 C52 22 36 12 16 14 C34 22 48 32 58 43 Z', '#3f9d4a')]
    fr = ''
    for d, c in frL:
        fr += f'<path d="{d}" fill="{c}"/>'
    mir = f'<g transform="translate(120 0) scale(-1 1)">{fr}</g>'
    top = '<path d="M60 41 C56 26 60 12 70 4 C68 18 66 30 63 42 Z" fill="#6cc24a"/>'
    dates = ''
    for (x, y) in [(50,49),(45,54),(52,55),(47,60),(54,61),(50,66)]:
        dates += f'<ellipse cx="{x}" cy="{y}" rx="3.6" ry="4.4" fill="#e9862e"/>'
        dates += f'<ellipse cx="{120-x}" cy="{y}" rx="3.6" ry="4.4" fill="#f2a93b"/>'
    b = sh(61,106,26,5)
    b += f'''<g {S}><path d="M52 105 C54 84 56 62 57 42 L64 42 C65 62 67 84 71 105 Z" fill="#b07a45"/></g>
<g fill="none" stroke="#7e5230" stroke-width="2.5" stroke-linecap="round"><path d="M56 52 Q60.5 55 64 52"/><path d="M55.5 62 Q60.5 65.5 65 62"/><path d="M55 72 Q61 76 66 72"/><path d="M54.5 82 Q61 86 67 82"/><path d="M54 92 Q61.5 96 68.5 92"/></g>
<path d="M59 46 C58 66 57 86 56 102" stroke="#d6a06a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<g fill="none" stroke="#8a5a30" stroke-width="2" stroke-linecap="round"><path d="M57 44 C54 48 50 48 50 49"/><path d="M63 44 C66 48 70 48 70 49"/></g>
<g stroke="{INK}" stroke-width="2.2">{dates}</g>
<g {S}>{fr}{mir}{top}</g>
<g fill="none" stroke="#8fd46a" stroke-width="2" stroke-linecap="round"><path d="M56 41 C44 34 30 34 16 42"/><path d="M64 41 C76 34 90 34 104 42"/><path d="M57 40 C50 28 40 20 26 16"/><path d="M63 40 C70 28 80 20 94 16"/></g>'''
    return b
A['palm'] = palm()

A['tree'] = sh(60,106,34,6) + f'''<g {S}>
<path d="M52 105 C56 92 56 78 54 64 L66 64 C64 78 64 92 69 105 Z" fill="#a8743a"/>
<path d="M56 78 C50 72 46 70 42 70" fill="none"/>
<path d="M30 68 C14 64 14 40 30 38 C28 18 50 8 62 17 C76 6 98 16 94 36 C110 40 108 66 92 69 C84 80 68 78 61 72 C52 80 36 78 30 68 Z" fill="#4fae46"/></g>
<path d="M28 60 C40 70 54 70 61 66 C70 72 86 72 96 60 C98 66 94 68 90 68 C82 76 68 76 61 70 C52 77 38 76 31 66 C28 64 27 62 28 60 Z" fill="#3a8c3e"/>
<g fill="#86d35e"><ellipse cx="44" cy="34" rx="10" ry="7"/><ellipse cx="72" cy="26" rx="8" ry="5"/><ellipse cx="86" cy="44" rx="5" ry="4"/></g>
<g fill="#ef6f5e" stroke="{INK}" stroke-width="2"><circle cx="40" cy="52" r="4.5"/><circle cx="76" cy="46" r="4.5"/><circle cx="62" cy="58" r="4.5"/></g>
<path d="M60 92 C61 84 61 76 60 68" stroke="#cf9a5c" stroke-width="2.5" fill="none" stroke-linecap="round"/>'''

def flower():
    pet = ''
    for i in range(6):
        a = i*60
        pet += f'<ellipse cx="60" cy="27" rx="10" ry="14" transform="rotate({a} 60 42)" fill="{"#ef6f5e" if i%2==0 else "#f4846f"}"/>'
    return sh(60,106,26,5) + f'''<path d="M60 105 C57 88 63 74 60 56" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>
<path d="M60 105 C57 88 63 74 60 56" fill="none" stroke="#3f9d4a" stroke-width="3.5" stroke-linecap="round"/>
<g {S}><path d="M59 90 C46 92 34 84 30 74 C44 72 54 78 59 88 Z" fill="#6cc24a"/><path d="M61 82 C74 84 86 76 90 66 C76 64 66 70 61 80 Z" fill="#3f9d4a"/>
{pet}<circle cx="60" cy="42" r="11" fill="#f2c14e"/></g>
<g fill="#fff" opacity=".55"><ellipse cx="54" cy="22" rx="3" ry="6" transform="rotate(-10 54 22)"/></g>
<g fill="#c8862a"><circle cx="56" cy="40" r="1.8"/><circle cx="63" cy="38" r="1.8"/><circle cx="62" cy="46" r="1.8"/><circle cx="56" cy="46" r="1.5"/></g>
<circle cx="57" cy="38" r="3" fill="#fff" opacity=".7"/>'''
A['flower'] = flower()

A['grasshopper'] = sh(60,104,44,6) + f'''<g {S} fill="none">
<path d="M28 46 C24 34 20 24 10 16"/><path d="M34 45 C34 32 36 22 30 10"/>
<path d="M102 34 L100 96 L92 98"/>
<path d="M40 70 L36 84 L30 96"/><path d="M52 73 L52 86 L46 97"/><path d="M64 72 L70 86 L66 97"/></g>
<g {S}>
<path d="M22 60 C22 46 36 44 48 50 C64 48 88 50 100 58 C104 64 100 70 92 72 C74 76 52 76 40 74 C30 76 22 70 22 60 Z" fill="#6cc24a"/>
<path d="M44 52 C62 44 88 46 102 58 C86 62 62 62 44 60 Z" fill="#3f9d4a"/>
<path d="M60 70 C72 46 92 28 104 32 C110 38 96 58 78 74 C70 78 62 76 60 70 Z" fill="#4fb04a"/>
<path d="M22 60 C22 50 28 46 36 47 C40 52 40 66 36 72 C28 72 22 68 22 60 Z" fill="#7fd05a"/></g>
<path d="M44 70 C58 73 78 72 92 68" stroke="#b6e68a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M70 66 C80 52 92 40 100 37" stroke="#9be070" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<g fill="none" stroke="#2f7a3a" stroke-width="2" stroke-linecap="round"><path d="M74 66 L78 60"/><path d="M82 60 L86 54"/><path d="M89 53 L93 47"/></g>
{eye(30,56,4.5)}<path d="M23 64 Q26 66 28 64" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round"/>'''

def caterpillar():
    segs = [(96,70),(84,62),(72,58),(60,60),(48,66)]
    b = sh(62,104,44,6)
    feet = ''.join(f'<ellipse cx="{x}" cy="{y+13}" rx="3.5" ry="4" fill="{INK}"/>' for x,y in segs)
    b += feet
    b += f'<g {S}>'
    for i,(x,y) in enumerate(segs):
        b += f'<circle cx="{x}" cy="{y}" r="13" fill="{"#6cc24a" if i%2 else "#58b544"}"/>'
    b += '<circle cx="32" cy="58" r="16" fill="#7fd05a"/></g>'
    for x,y in segs:
        b += f'<circle cx="{x-2}" cy="{y-5}" r="3.6" fill="#f2c14e" stroke="{INK}" stroke-width="1.6"/>'
        b += f'<path d="M{x-7} {y+5} Q{x} {y+9} {x+7} {y+5}" stroke="#3f9d4a" stroke-width="2" fill="none" stroke-linecap="round"/>'
    b += f'''<g {S} fill="none"><path d="M28 43 C26 34 20 30 16 30"/><path d="M38 43 C40 34 44 30 48 30"/></g>
<g fill="#ef6f5e" stroke="{INK}" stroke-width="2"><circle cx="16" cy="29" r="3.5"/><circle cx="48" cy="29" r="3.5"/></g>
{eye(26,55,3.6)}{eye(37,55,3.6)}<path d="M24 65 Q30 70 36 65" stroke="{INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<circle cx="20" cy="62" r="2.6" fill="#ef6f5e" opacity=".6"/><ellipse cx="38" cy="49" rx="4" ry="2.5" fill="#fff" opacity=".45"/>'''
    return b
A['caterpillar'] = caterpillar()

A['rabbit'] = sh(64,105,38,6) + f'''<g {S}>
<ellipse cx="52" cy="26" rx="7.5" ry="21" transform="rotate(14 52 26)" fill="#d9a35c"/>
<ellipse cx="38" cy="28" rx="7.5" ry="21" transform="rotate(-12 38 28)" fill="#e9c27a"/>
<ellipse cx="72" cy="80" rx="30" ry="22" fill="#e9c27a"/>
<circle cx="100" cy="78" r="9" fill="#fff7e6"/>
<ellipse cx="84" cy="99" rx="15" ry="6" fill="#d9a35c"/>
<circle cx="42" cy="60" r="19" fill="#e9c27a"/>
<ellipse cx="50" cy="98" rx="7" ry="5" fill="#d9a35c"/></g>
<ellipse cx="38" cy="30" rx="3" ry="14" transform="rotate(-12 38 30)" fill="#f4a3a0"/>
<path d="M50 76 C58 92 80 96 92 90" stroke="#c8994a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="72" rx="9" ry="6" fill="#f6dcaa"/>
<ellipse cx="32" cy="66" rx="7" ry="5" fill="#fff7e6"/>
{eye(36,55,4)}<ellipse cx="24.5" cy="62" rx="3" ry="2.5" fill="#ef6f5e" stroke="{INK}" stroke-width="1.5"/>
<path d="M25 66 Q28 69 31 67" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
<circle cx="44" cy="66" r="3" fill="#ef6f5e" opacity=".45"/>'''

A['mouse'] = sh(62,104,42,6) + f'''<path d="M92 88 C106 92 112 80 106 72 C100 64 92 72 100 76" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>
<path d="M92 88 C106 92 112 80 106 72 C100 64 92 72 100 76" fill="none" stroke="#f4a3a0" stroke-width="3" stroke-linecap="round"/>
<g {S}>
<path d="M16 76 C22 54 56 42 80 52 C98 60 100 86 86 95 C66 104 30 98 16 76 Z" fill="#a98a72"/>
<circle cx="52" cy="46" r="14" fill="#a98a72"/>
<ellipse cx="40" cy="98" rx="7" ry="4" fill="#f4a3a0"/><ellipse cx="74" cy="99" rx="8" ry="4" fill="#f4a3a0"/></g>
<circle cx="52" cy="46" r="8.5" fill="#f4a3a0"/>
<path d="M40 88 C56 96 76 96 88 88" stroke="#8a6c56" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M18 78 C28 88 44 92 56 90 C44 84 30 82 18 78 Z" fill="#d9c3ad"/>
<ellipse cx="66" cy="60" rx="10" ry="5" fill="#c4a78f" transform="rotate(-10 66 60)"/>
{eye(35,66,4)}<circle cx="16.5" cy="76" r="3.6" fill="#ef6f5e" stroke="{INK}" stroke-width="1.6"/>
<g stroke="{INK}" stroke-width="1.6" stroke-linecap="round"><path d="M22 76 L8 70"/><path d="M22 79 L7 81"/></g>'''

def lizard():
    def leg(d):
        return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="{d}" fill="none" stroke="#d9a35c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>')
    def toes(x,y):
        return f'<g stroke="{INK}" stroke-width="2.6" stroke-linecap="round"><path d="M{x} {y} l-6 3"/><path d="M{x} {y} l0 6"/><path d="M{x} {y} l6 3"/></g>'
    b = sh(62,100,46,6)
    b += leg('M52 64 L60 52 L68 50') + leg('M90 66 L98 56 L106 56')   # far legs
    b += f'''<g {S}><path d="M10 60 C14 50 26 46 38 50 C54 46 74 50 88 56 C100 60 106 66 114 60 C114 74 100 76 86 70 C70 70 54 72 40 70 C28 72 14 70 10 60 Z" fill="#e9c27a"/></g>
<path d="M18 66 C30 69 50 68 64 67 C76 67 88 68 98 70" stroke="#f6dcaa" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M40 52 C56 48 74 52 86 57" stroke="#c8994a" stroke-width="4" fill="none" stroke-linecap="round"/>
<g fill="#a8743a"><circle cx="48" cy="57" r="2.6"/><circle cx="60" cy="56" r="2.6"/><circle cx="72" cy="58" r="2.6"/><circle cx="84" cy="62" r="2.2"/><circle cx="96" cy="66" r="2"/><circle cx="54" cy="63" r="2"/><circle cx="68" cy="64" r="2"/></g>'''
    b += leg('M42 68 L34 80 L38 88') + leg('M78 68 L84 80 L80 88')
    b += toes(38,89) + toes(80,89)
    b += f'''{eye(22,55,4)}<path d="M11 61 Q18 64 26 62" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="14" cy="56" r="1.5" fill="{INK}"/>'''
    return b
A['lizard'] = lizard()

A['sparrow'] = sh(60,106,30,5) + f'''<g {S} fill="none"><path d="M56 88 L54 102 M54 102 L48 104 M54 102 L58 105"/><path d="M68 88 L68 102 M68 102 L62 104 M68 102 L72 105"/></g>
<g {S}>
<path d="M78 70 L108 52 L112 62 L86 82 Z" fill="#8a5a30"/>
<ellipse cx="64" cy="70" rx="30" ry="23" fill="#c48850"/>
<path d="M40 72 C42 88 62 94 78 88 C70 84 56 80 40 72 Z" fill="#fff0d6"/>
<path d="M58 60 C74 54 94 60 96 74 C88 84 70 84 60 76 C56 70 56 64 58 60 Z" fill="#9a6232"/>
<circle cx="40" cy="48" r="18" fill="#c48850"/>
<path d="M23 46 L12 51 L23 55 Z" fill="#f2a93b"/></g>
<path d="M30 38 C36 30 50 30 56 40 C48 38 38 38 30 38 Z" fill="#8f9aa0"/>
<path d="M26 52 C30 62 40 66 46 62 C40 58 34 56 28 52 Z" fill="#fff0d6"/>
<path d="M24 56 C26 64 32 70 38 70 C34 64 30 60 24 56 Z" fill="{INK}"/>
<g fill="none" stroke="#fff0d6" stroke-width="2.2" stroke-linecap="round"><path d="M66 64 L76 70"/><path d="M72 62 L82 68"/></g>
<g fill="none" stroke="#5e3a1c" stroke-width="2.2" stroke-linecap="round"><path d="M64 72 C72 78 82 78 90 74"/></g>
{eye(36,46,4)}'''

A['chicken'] = sh(60,106,34,6) + f'''<g {S} fill="none"><path d="M54 92 L52 104 M52 104 L45 105 M52 104 L56 106"/><path d="M68 92 L70 104 M70 104 L64 105 M70 104 L76 106"/></g>
<g {S}>
<path d="M84 52 C90 30 104 24 110 32 C112 46 104 58 96 64 Z" fill="#b5471e"/>
<path d="M82 56 C90 40 100 38 104 44 C104 56 98 64 92 68 Z" fill="#d9632b"/>
<path d="M28 60 C26 42 40 30 52 38 C60 46 62 54 72 54 C88 54 100 58 100 74 C100 90 84 98 62 98 C42 98 28 86 28 60 Z" fill="#e8833a"/>
<path d="M34 26 C34 20 40 18 42 24 C44 16 52 18 50 26 C54 22 60 26 56 32 L36 34 Z" fill="#e23b3b"/>
<path d="M26 44 L12 48 L26 52 Z" fill="#f2c14e"/>
<path d="M27 52 C22 56 22 64 28 64 C31 60 31 56 28 52 Z" fill="#e23b3b"/>
<path d="M56 66 C70 58 88 62 92 74 C86 86 66 86 58 78 C54 74 54 70 56 66 Z" fill="#c55e22"/></g>
<path d="M38 76 C44 88 56 94 70 94" stroke="#f2a65e" stroke-width="3" fill="none" stroke-linecap="round"/>
<g fill="none" stroke="#f2a65e" stroke-width="2.2" stroke-linecap="round"><path d="M64 72 C70 76 78 76 84 74"/><path d="M66 78 C72 81 78 81 84 79"/></g>
<ellipse cx="44" cy="38" rx="5" ry="3" fill="#f6b27a" opacity=".8"/>
{eye(36,42,4)}'''

def snake():
    d = 'M98 96 C80 104 34 104 26 92 C20 80 48 72 72 76 C92 80 92 90 72 90 C56 90 46 86 48 74 C50 62 58 56 52 46'
    return sh(62,102,44,6) + f'''<path d="{d}" fill="none" stroke="{INK}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{d}" fill="none" stroke="#e9c27a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{d}" fill="none" stroke="#b07a45" stroke-width="6" stroke-dasharray="5 9" stroke-linecap="round"/>
<path d="M30 96 C46 102 76 102 92 98" fill="none" stroke="#f6dcaa" stroke-width="3" stroke-linecap="round"/>
<g {S}><path d="M34 40 C34 28 50 24 58 30 C66 36 64 48 54 52 C44 54 34 50 34 40 Z" fill="#e9c27a"/></g>
<path d="M40 32 C46 28 54 28 58 32" fill="none" stroke="#b07a45" stroke-width="3" stroke-linecap="round"/>
{eye(43,39,3.8)}{eye(53,40,3.8)}
<path d="M40 46 Q46 51 53 47" stroke="{INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<circle cx="37" cy="45" r="2.6" fill="#ef6f5e" opacity=".55"/><circle cx="58" cy="46" r="2.6" fill="#ef6f5e" opacity=".55"/>'''
A['snake'] = snake()

A['cat'] = sh(62,106,34,6) + f'''<path d="M84 98 C104 100 112 86 106 72 C102 64 96 64 96 70" fill="none" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>
<path d="M84 98 C104 100 112 86 106 72 C102 64 96 64 96 70" fill="none" stroke="#f2a93b" stroke-width="6" stroke-linecap="round"/>
<g {S}>
<path d="M44 100 C36 86 40 62 58 56 C78 50 92 70 90 88 C90 98 84 102 74 102 L50 102 C46 102 45 101 44 100 Z" fill="#f2a93b"/>
<path d="M24 26 L32 44 L42 34 Z" fill="#f2a93b"/><path d="M58 22 L52 42 L64 38 Z" fill="#f2a93b"/>
<ellipse cx="44" cy="48" rx="22" ry="19" fill="#f2a93b"/>
<ellipse cx="48" cy="100" rx="8" ry="5" fill="#fff7e6"/><ellipse cx="64" cy="101" rx="8" ry="5" fill="#fff7e6"/></g>
<path d="M28 30 L33 40 L38 34 Z" fill="#f4a3a0"/><path d="M57 28 L54 38 L60 37 Z" fill="#f4a3a0"/>
<path d="M50 72 C46 82 48 92 54 98 C58 90 58 80 56 70 Z" fill="#fff7e6"/>
<ellipse cx="38" cy="56" rx="10" ry="7" fill="#fff7e6"/>
<g fill="none" stroke="#d9822b" stroke-width="3" stroke-linecap="round"><path d="M40 31 L42 38"/><path d="M48 30 L48 37"/><path d="M72 62 C78 66 80 70 80 74"/><path d="M80 72 C86 76 88 80 88 86"/></g>
{eye(34,46,4)}{eye(50,46,4)}<path d="M39 53 L43 53 L41 56 Z" fill="#ef6f5e" stroke="{INK}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M36 59 Q41 62 41 57 Q41 62 46 59" stroke="{INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<g stroke="{INK}" stroke-width="1.5" stroke-linecap="round"><path d="M30 56 L18 54"/><path d="M30 59 L18 62"/><path d="M52 56 L64 54"/><path d="M52 59 L64 62"/></g>'''

A['fox'] = sh(60,106,44,6) + f'''<g {S}>
<path d="M84 66 C100 56 116 60 116 74 C116 86 100 90 88 82 Z" fill="#e0662f"/>
<path d="M106 62 C114 64 118 70 116 78 C112 82 106 82 102 78 C104 72 106 68 106 62 Z" fill="#fff7e6"/>
<path d="M46 80 L44 102 L52 102 L54 82 Z" fill="#3b2a22"/><path d="M80 80 L84 102 L92 102 L88 78 Z" fill="#3b2a22"/>
<ellipse cx="68" cy="72" rx="26" ry="15" fill="#e0662f"/>
<path d="M60 82 L58 102 L66 102 L68 84 Z" fill="#3b2a22"/><path d="M70 82 L72 102 L80 102 L78 82 Z" fill="#4a3428"/>
<path d="M28 20 L26 46 L42 40 Z" fill="#e0662f"/><path d="M50 18 L42 40 L56 44 Z" fill="#e0662f"/>
<path d="M22 52 C24 40 36 36 48 40 C58 44 60 58 52 64 C44 70 34 66 26 62 L10 58 C12 54 16 52 22 52 Z" fill="#e0662f"/></g>
<path d="M30 25 L29 41 L39 38 Z" fill="#fff0d6"/><path d="M49 24 L44 39 L52 41 Z" fill="#fff0d6"/>
<path d="M12 58 C20 62 30 66 40 66 C46 68 50 72 48 78 C40 76 34 70 26 66 C20 64 14 62 12 58 Z" fill="#fff7e6"/>
<path d="M44 66 C46 74 50 80 56 82 C52 76 52 72 50 66 Z" fill="#fff7e6"/>
<path d="M58 62 C68 60 82 62 90 68" stroke="#f28a55" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="10" cy="57" r="3.4" fill="{INK}"/>{eye(34,50,4)}'''

A['falcon'] = sh(62,108,30,5) + f'''<g {S}><path d="M18 100 L104 100" stroke-width="8" fill="none"/></g>
<path d="M18 100 L104 100" stroke="#a8743a" stroke-width="3" stroke-linecap="round"/>
<g {S}>
<path d="M60 84 L58 106 L76 106 L72 84 Z" fill="#7e4a24"/>
<ellipse cx="60" cy="66" rx="23" ry="30" fill="#fff0d6"/>
<path d="M70 42 C88 46 92 70 84 92 C80 100 70 100 66 94 C72 76 72 58 64 44 Z" fill="#a8622e"/>
<circle cx="52" cy="36" r="17" fill="#a8622e"/>
<path d="M36 34 C32 34 28 38 30 44 L36 42 Z" fill="#f2c14e"/>
<path d="M48 96 L46 100 M52 96 L52 100 M56 96 L58 100" fill="none"/></g>
<g fill="#f2c14e" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"><path d="M46 92 L44 100 L58 100 L56 92 Z"/></g>
<path d="M36 42 C38 50 44 54 50 52 C48 46 46 42 44 38 Z" fill="#fff0d6"/>
<path d="M44 40 C46 48 46 54 44 58" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
<g fill="#a8622e"><path d="M54 62 l3 5 l-3 1 z"/><path d="M62 70 l3 5 l-3 1 z"/><path d="M52 76 l3 5 l-3 1 z"/><path d="M60 84 l3 5 l-3 1 z"/><path d="M48 66 l3 5 l-3 1 z"/></g>
<g fill="none" stroke="#7a4220" stroke-width="2.4" stroke-linecap="round"><path d="M74 56 C80 62 82 70 80 78"/><path d="M70 64 C74 70 76 78 74 86"/></g>
<ellipse cx="58" cy="28" rx="6" ry="3.5" fill="#c4834b"/>
<circle cx="42" cy="34" r="5.5" fill="#f2c14e" stroke="{INK}" stroke-width="2"/>{eye(42,34,3.2)}'''

A['goat'] = sh(62,106,38,6) + f'''<g {S}>
<path d="M44 80 L42 102 L50 102 L52 82 Z" fill="#d9a35c"/><path d="M82 80 L84 102 L92 102 L90 78 Z" fill="#d9a35c"/>
<path d="M96 60 L106 50 L104 62 Z" fill="#fff7e6"/>
<path d="M40 64 C40 56 50 52 60 54 L88 54 C98 54 102 62 100 72 C98 82 90 86 80 86 L52 86 C44 86 40 76 40 64 Z" fill="#fff7e6"/>
<path d="M56 84 L56 102 L64 102 L64 84 Z" fill="#e9d2b0"/><path d="M74 84 L76 102 L84 102 L82 84 Z" fill="#e9d2b0"/>
<path d="M34 30 C30 16 42 10 52 18" fill="none" stroke-width="7"/>
<path d="M38 30 C42 60 46 70 50 64 C52 54 50 44 46 34 Z" fill="#fff7e6"/>
<path d="M22 38 C22 28 32 24 42 28 C48 32 48 44 44 54 C40 60 30 62 24 56 C20 52 20 44 22 38 Z" fill="#fff7e6"/>
<path d="M42 34 C50 32 60 36 62 42 C54 46 46 44 42 38 Z" fill="#d9a35c"/>
<path d="M26 56 C26 64 30 70 34 72 C34 66 34 60 32 56 Z" fill="#d9c3ad"/></g>
<path d="M34 30 C30 16 42 10 52 18" fill="none" stroke="#c8994a" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="72" cy="66" rx="12" ry="8" fill="#d9a35c"/><ellipse cx="58" cy="62" rx="5" ry="4" fill="#d9a35c"/>
<path d="M50 80 C62 84 80 84 94 78" stroke="#e9d2b0" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="23.5" cy="49" r="2" fill="{INK}"/>{eye(32,38,3.6)}'''

A['camel'] = sh(62,108,40,5) + f'''<g {S} fill="none"><path d="M100 52 C106 58 106 66 102 72"/></g>
<path d="M54 62 C42 60 38 50 36 40 C34 32 32 28 26 28" fill="none" stroke="{INK}" stroke-width="19" stroke-linecap="round"/>
<g {S}>
<path d="M52 62 L48 84 L50 104 L56 104 L56 84 L60 66 Z" fill="#c8994a"/><path d="M86 62 L90 84 L88 104 L94 104 L96 84 L94 62 Z" fill="#c8994a"/>
<path d="M44 56 C46 48 54 46 60 48 C64 30 84 26 90 42 C98 44 102 52 100 62 C98 70 90 72 80 72 L54 72 C46 72 42 64 44 56 Z" fill="#e9c27a"/>
<path d="M60 68 L58 86 L60 104 L66 104 L66 86 L68 70 Z" fill="#e0b46a"/><path d="M78 70 L82 86 L80 104 L86 104 L88 86 L86 68 Z" fill="#e0b46a"/></g>
<path d="M54 62 C42 60 38 50 36 40 C34 32 32 28 26 28" fill="none" stroke="#e9c27a" stroke-width="13" stroke-linecap="round"/>
<g {S}><path d="M8 34 C6 26 14 19 24 19 C33 19 37 26 35 32 C33 38 25 41 16 41 C12 41 9 38 8 34 Z" fill="#e9c27a"/>
<path d="M28 18 L32 12 L34 20 Z" fill="#d9a35c"/></g>
<path d="M8 34 C9 39 13 41 18 40" stroke="#c8994a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path d="M46 54 C42 50 40 44 39 38" stroke="#f6dcaa" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M64 46 C68 36 80 32 86 40" stroke="#f6dcaa" stroke-width="3" fill="none" stroke-linecap="round"/>
<path d="M50 68 C58 72 78 74 94 68" stroke="#c8994a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<g fill="{INK}"><rect x="48" y="102" width="9" height="3" rx="1.5"/><rect x="58" y="102" width="9" height="3" rx="1.5"/><rect x="78" y="102" width="9" height="3" rx="1.5"/><rect x="87" y="102" width="9" height="3" rx="1.5"/></g>
<circle cx="11" cy="31" r="1.8" fill="{INK}"/>{eye(22,27,3.4)}<path d="M18 22.5 C20 21 24 21 26.5 22.5" stroke="{INK}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M9.5 36.5 Q13 38.5 17 36.5" stroke="{INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>'''

A['bee'] = sh(60,104,30,5) + f'''<g {S}>
<ellipse cx="58" cy="34" rx="14" ry="22" transform="rotate(-20 58 34)" fill="#d8f3f7" />
<ellipse cx="74" cy="36" rx="12" ry="20" transform="rotate(18 74 36)" fill="#bfe9f0"/>
<path d="M96 66 L108 68 L96 74 Z" fill="{INK}"/>
<ellipse cx="66" cy="70" rx="32" ry="22" fill="#f2c14e"/></g>
<path d="M58 49 C52 58 52 82 58 91 L68 92 C62 82 62 58 68 48 Z" fill="{INK}"/>
<path d="M78 50 C72 58 72 82 78 90 L86 88 C80 80 80 60 86 52 Z" fill="{INK}"/>
<path d="M40 80 C50 88 64 90 78 88" stroke="#e0a83a" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="54" cy="56" rx="6" ry="3" fill="#fff" opacity=".6"/>
<g {S}><circle cx="34" cy="64" r="16" fill="#f6d06a"/></g>
<g {S} fill="none"><path d="M30 50 C28 40 22 36 18 36"/><path d="M38 49 C40 40 44 36 48 36"/></g>
<g fill="{INK}"><circle cx="18" cy="36" r="3"/><circle cx="48" cy="36" r="3"/></g>
{eye(28,62,3.6)}{eye(39,62,3.6)}<path d="M28 70 Q34 75 40 70" stroke="{INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
<circle cx="24" cy="69" r="2.4" fill="#ef6f5e" opacity=".6"/>'''

def sun():
    rays = ''
    for i in range(12):
        a = i*30
        rays += f'<path d="M51 30 C54 20 57 12 60 4 C63 12 66 20 69 30 Z" transform="rotate({a} 60 60)" fill="{"#f2a93b" if i%2 else "#f6c84e"}"/>'
    return f'''<g transform="translate(60 60) scale(.86) translate(-60 -60)"><g {S}>{rays}<circle cx="60" cy="60" r="33" fill="#f6c84e"/></g>
<path d="M60 26 A34 34 0 0 1 94 60 A34 34 0 0 1 60 94 C78 84 84 70 84 58 C84 44 74 32 60 26 Z" fill="#f2a93b" opacity=".55"/>
<ellipse cx="48" cy="42" rx="10" ry="6" transform="rotate(-30 48 42)" fill="#fff6c8" opacity=".8"/>
{eye(49,58,4)}{eye(71,58,4)}<path d="M48 70 Q60 80 72 70" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="42" cy="68" r="4" fill="#ef6f5e" opacity=".45"/><circle cx="78" cy="68" r="4" fill="#ef6f5e" opacity=".45"/></g>'''
A['sun'] = sun()

A['rain'] = f'''<g {S}>
<path d="M26 64 C12 64 10 44 24 42 C24 26 42 18 54 28 C62 14 86 16 90 34 C106 34 112 50 102 60 C100 64 96 66 92 66 L28 66 Z" fill="#eef8fb"/></g>
<path d="M30 62 C40 66 80 66 98 60 C96 64 94 66 90 66 L28 66 C24 66 22 64 30 62 Z" fill="#b9dfe8"/>
<path d="M28 46 C30 34 42 28 52 32" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
<g {S}>
<path d="M34 76 C34 76 26 86 26 92 C26 96 30 99 34 99 C38 99 42 96 42 92 C42 86 34 76 34 76 Z" fill="#2bb3c0"/>
<path d="M60 74 C60 74 52 84 52 90 C52 94 56 97 60 97 C64 97 68 94 68 90 C68 84 60 74 60 74 Z" fill="#2bb3c0"/>
<path d="M86 76 C86 76 78 86 78 92 C78 96 82 99 86 99 C90 99 94 96 94 92 C94 86 86 76 86 76 Z" fill="#2bb3c0"/>
<path d="M47 98 C47 98 41 105 41 109 C41 112 44 114 47 114 C50 114 53 112 53 109 C53 105 47 98 47 98 Z" fill="#59c8d3"/>
<path d="M73 98 C73 98 67 105 67 109 C67 112 70 114 73 114 C76 114 79 112 79 109 C79 105 73 98 73 98 Z" fill="#59c8d3"/></g>
<g fill="#fff" opacity=".7"><ellipse cx="31" cy="90" rx="2" ry="3.5"/><ellipse cx="57" cy="88" rx="2" ry="3.5"/><ellipse cx="83" cy="90" rx="2" ry="3.5"/></g>
{eye(48,46,3.6)}{eye(70,46,3.6)}<path d="M53 54 Q59 59 65 54" stroke="{INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>'''

# ---------------- mascot: hoopoe detective, viewBox 160 ---------------
def hoopoe(pose):
    crest = ''
    feathers = [(-58,'#e9862e'),(-38,'#f2a93b'),(-18,'#f2a93b'),(2,'#e9862e'),(22,'#f2a93b'),(42,'#e9862e')]
    for a,c in feathers:
        crest += (f'<g transform="rotate({a} 76 50)"><path d="M70 50 C68 34 72 18 76 10 C80 18 84 34 82 50 Z" fill="{c}"/>'
                  f'<path d="M72.5 22 C73 16 75 12 76 10 C77 12 79 16 79.5 22 C77 24 75 24 72.5 22 Z" fill="{INK}"/>'
                  f'<path d="M72.4 26 L79.6 26" stroke="#fff7e6" stroke-width="2.5"/></g>')
    shadow = f'<ellipse cx="86" cy="150" rx="40" ry="6" fill="{INK}" opacity=".12"/>'
    legs = f'<g {S} fill="none"><path d="M78 128 L74 146 M74 146 L66 148 M74 146 L78 149"/><path d="M94 128 L96 146 M96 146 L88 148 M96 146 L102 149"/></g>'
    tail = (f'<g {S}><path d="M104 112 L140 136 L130 146 L98 124 Z" fill="{INK}"/></g>'
            f'<path d="M119 124 L129 131 L124 137 L114 130 Z" fill="#fff7e6"/>')
    body = (f'<g {S}><ellipse cx="88" cy="100" rx="30" ry="33" fill="#f0b97a"/></g>'
            f'<path d="M64 104 C66 120 78 130 92 130 C82 122 72 112 64 104 Z" fill="#fde3bd"/>'
            f'<g fill="none" stroke="#d9925a" stroke-width="2" stroke-linecap="round"><path d="M70 110 l3 4"/><path d="M76 116 l3 4"/><path d="M72 120 l3 4"/></g>')
    wing_folded = (f'<g {S}><path d="M84 92 C100 82 120 88 122 108 C122 122 108 130 94 124 C86 116 82 104 84 92 Z" fill="{INK}"/></g>'
                   f'<g fill="none" stroke="#fff7e6" stroke-width="3.2" stroke-linecap="round"><path d="M92 96 C100 92 110 94 116 100"/><path d="M90 106 C100 102 112 104 120 110"/><path d="M92 116 C100 114 108 116 116 120"/></g>')
    head = (crest + f'<g {S}><circle cx="70" cy="64" r="21" fill="#f2b06a"/></g>'
            f'<ellipse cx="62" cy="56" rx="7" ry="4" fill="#fde3bd" opacity=".8"/>'
            f'<path d="M50 66 C38 70 26 78 14 92 C28 84 40 78 52 74 Z" fill="#3b2a22" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>'
            + eye(62,60,4.6) + f'<circle cx="68" cy="72" r="3.5" fill="#ef6f5e" opacity=".5"/>')
    if pose == 'wave':
        wing = (f'<g {S}><path d="M96 98 C100 78 108 58 122 42 C128 36 136 38 136 46 C140 46 144 52 138 58 C142 60 142 68 134 70 C126 84 116 96 106 106 Z" fill="{INK}"/></g>'
                f'<g fill="none" stroke="#fff7e6" stroke-width="3.2" stroke-linecap="round"><path d="M104 90 L118 94"/><path d="M110 78 L126 82"/><path d="M118 64 L132 66"/></g>'
                f'<g fill="none" stroke="#f2a93b" stroke-width="3" stroke-linecap="round"><path d="M146 36 C150 40 150 46 148 50"/><path d="M142 26 C148 28 154 34 154 42"/></g>')
        return svg(shadow + tail + legs + body + wing + head, 160)
    if pose == 'think':
        wing = (f'<g {S}><path d="M90 96 C80 92 70 90 60 86 C54 84 52 90 56 92 C66 98 78 104 92 108 Z" fill="{INK}"/></g>'
                f'<g fill="none" stroke="#fff7e6" stroke-width="3" stroke-linecap="round"><path d="M66 90 L64 96"/><path d="M76 94 L74 100"/></g>')
        q = (f'<g {S}><path d="M120 24 C120 14 136 12 138 22 C139 30 128 30 128 38" fill="none" stroke="#2bb3c0" stroke-width="5"/>'
             f'<circle cx="128" cy="47" r="3" fill="#2bb3c0" stroke="none"/></g>'
             f'<g fill="#fff7e6" stroke="{INK}" stroke-width="2"><circle cx="104" cy="44" r="3"/><circle cx="112" cy="34" r="4.5"/></g>')
        return svg(shadow + tail + legs + body + wing_folded + head + wing + q, 160)
    if pose == 'magnifier':
        mag = (f'<g {S}><path d="M42 112 L58 98" stroke-width="12" fill="none"/></g>'
               f'<path d="M42 112 L58 98" stroke="#a8743a" stroke-width="6" stroke-linecap="round"/>'
               f'<g {S}><circle cx="34" cy="100" r="22" fill="#2bb3c0" fill-opacity=".28" stroke-width="6"/></g>'
               f'<circle cx="34" cy="100" r="22" fill="none" stroke="#f2a93b" stroke-width="3"/>'
               f'<path d="M22 92 C24 86 30 82 36 82" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>')
        # re-order: lens then handle on top of lens edge
        mag = (f'<g {S}><circle cx="36" cy="102" r="21" fill="#bfeef2" fill-opacity=".55" stroke-width="7"/></g>'
               f'<circle cx="36" cy="102" r="21" fill="none" stroke="#f2a93b" stroke-width="3"/>'
               f'<path d="M24 94 C26 88 31 85 37 85" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'
               f'<path d="M52 117 L66 130" stroke="{INK}" stroke-width="12" stroke-linecap="round"/>'
               f'<path d="M52 117 L66 130" stroke="#a8743a" stroke-width="6" stroke-linecap="round"/>')
        wing = (f'<g {S}><path d="M92 100 C82 108 72 116 62 122 C56 126 60 132 66 130 C78 124 90 118 100 112 Z" fill="{INK}"/></g>'
                f'<g fill="none" stroke="#fff7e6" stroke-width="3" stroke-linecap="round"><path d="M76 112 L80 118"/><path d="M86 106 L90 112"/></g>')
        return svg(shadow + tail + legs + body + wing_folded + head + mag + wing, 160)

for k, v in A.items():
    open(os.path.join(OUT, k + '.svg'), 'w').write(svg(v))
for p in ['wave', 'think', 'magnifier']:
    open(os.path.join(OUT, f'mascot-{p}.svg'), 'w').write(hoopoe(p))
print(len(A) + 3, 'files')
