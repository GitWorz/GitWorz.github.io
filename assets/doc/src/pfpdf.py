import asyncio, shutil
from playwright.async_api import async_playwright
shutil.copytree('/tmp/pth', '/home/claude/pf/.pth', dirs_exist_ok=True)

def L(fr, en):
    return f'<span lang="fr">{fr}</span><span lang="en">{en}</span>'

X = [
  ('E01', L('Cours · 1 semaine','Course · 1 week'), L('Abat-jour modulaire','Modular lampshade'), L('Une seule pièce répétée, découpée au laser dans du carton.','One repeated part, laser-cut from cardboard.'), 'abat-jour/img/final-1.webp', 'abat-jour/'),
  ('E02', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), L('Synthé logique','Logic-noise synth'), L('Portes logiques qui oscillent, du breadboard au PCB.','Oscillating logic gates, from breadboard to PCB.'), 'assets/img/x/syn-pcb-3d.webp', 'explorations/synthe/'),
  ('E03', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), 'Testeur 18650' if False else L('Testeur 18650','18650 tester'), L('Charge active à courant constant pour mesurer une cellule.','Constant-current active load to measure a cell.'), 'assets/img/x/bat-3d-face.webp', 'explorations/testeur-18650/'),
  ('E04', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), L('Tir à la corde','Tug of war'), L('Deux consoles ESP32 qui s’affrontent sans fil.','Two ESP32 consoles battling wirelessly.'), '.pth/tir-a-la-corde.jpg', 'explorations/tir-a-la-corde/'),
  ('E05', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), L('Proie–prédateur','Predator–prey'), L('Écosystème Unity piloté par des machines à états.','Unity ecosystem driven by state machines.'), '.pth/proie-predateur.jpg', 'explorations/proie-predateur/'),
  ('E06', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), 'Image-in', L('Moteur de calques et de filtres piloté par une config.','Layer and filter engine driven by a config.'), 'assets/img/x/img-selective.webp', 'explorations/image-in/'),
  ('E07', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), L('API wiki','Wiki API'), L('Back-end FastAPI : Markdown, import Wikipédia, sécurité.','FastAPI back end: Markdown, Wikipedia import, security.'), '.pth/wiki-api.jpg', 'explorations/wiki-api/'),
  ('E08', L('Cours · &lt; 1 semaine','Course · &lt; 1 week'), L('Compteur 0–99','0–99 counter'), L('Compteur de clics à deux digits en logique CMOS (CD4033B).','Two-digit click counter in CMOS logic (CD4033B).'), None, ''),
]

def xcard(c):
    n, k, t, d, img, url = c
    th = f'<div class="th" style="background-image:url(/{img})"></div>' if img else '<div class="th seg">42</div>'
    u = f'<div class="u">gitworz.github.io/{url}</div>' if url else ''
    return f'<div class="xc">{th}<div class="xb"><div class="xk"><b>{n}</b>{k}</div><h4>{t}</h4><p>{d}</p>{u}</div></div>'

def project(num, kick, t1, t2, lede, more, facts, tags, ill, photos, url):
    f = ''.join(f'<div class="f"><b>{a}</b><span>{b}</span></div>' for a, b in facts)
    tg = ''.join(f'<span>{x}</span>' for x in tags)
    ph = ''.join(f'<div class="ph" style="background-image:url(/{p})"></div>' for p in photos)
    return f'''<section class="page proj"><div class="pl">
<div class="kick">{kick}</div><h2>{t1}<em>{t2}</em></h2><p class="lede">{lede}</p><p class="more">{more}</p>
<div class="facts">{f}</div><div class="tags">{tg}</div><div class="u">gitworz.github.io/{url}</div></div>
<div class="pr"><div class="ill"><img src="/assets/img/ill/{ill}.svg" lang="fr"><img src="/assets/img/ill/{ill}-en.svg" lang="en"></div><div class="phs">{ph}</div></div>
<div class="pn">{num}</div></section>'''

CSS = '''
@page{size:297mm 210mm;margin:0}
*{margin:0;box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
:root:not([data-l="en"]) [lang="en"]:not(html){display:none!important}
:root[data-l="en"] [lang="fr"]:not(html){display:none!important}
body{font-family:Geist,sans-serif;color:#16170f;background:#f1ece1;font-size:10.5pt;line-height:1.45}
.page{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always;background:#f1ece1}
.page:last-child{page-break-after:auto}
.mono,.kick,.u,.xk,.pn,.tags span{font-family:'Geist Mono',monospace}
h1,h2,h3{font-family:'Instrument Serif',serif;font-weight:400}
em{font-style:italic;color:#2f5d50}
.kick{font-size:8pt;letter-spacing:.1em;text-transform:uppercase;color:#76776b}
.u{font-size:8pt;color:#b0823a}
.pn{position:absolute;right:14mm;bottom:10mm;font-size:8pt;color:#76776b}
/* cover */
.cover{display:flex}
.cover .l{flex:1;padding:18mm 16mm;display:flex;flex-direction:column}
.cover h1{font-size:92pt;line-height:.9;margin-top:auto}
.cover h1 em{display:block}
.cover .tag{font-size:17pt;margin-top:8mm;max-width:150mm;line-height:1.3}
.cover .meta{margin-top:auto;display:grid;grid-template-columns:auto auto;gap:2mm 10mm;font-size:9pt;align-self:start}
.cover .meta b{font-family:'Geist Mono',monospace;font-weight:400;font-size:7.5pt;letter-spacing:.08em;text-transform:uppercase;color:#76776b}
.cover .r{width:112mm;background:#c9cdd2 url(/assets/img/portrait.webp) center 18%/cover}
/* project */
.proj{display:grid;grid-template-columns:118mm 1fr;gap:12mm;padding:16mm 16mm 14mm}
.pl{display:flex;flex-direction:column}
.proj h2{font-size:64pt;line-height:.9;margin-top:6mm}
.proj h2 em{display:block}
.lede{font-size:13pt;line-height:1.35;margin-top:7mm}
.more{margin-top:4mm;color:#3d3f35}
.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;margin-top:7mm;border-top:1px solid rgba(22,23,15,.16);padding-top:4mm}
.f b{display:block;font-family:'Instrument Serif',serif;font-weight:400;font-size:28pt;line-height:1;color:#2f5d50}
.f span{font-size:8.5pt;color:#3d3f35}
.tags{display:flex;flex-wrap:wrap;gap:2mm;margin-top:6mm}
.tags span{font-size:7.5pt;border:1px solid rgba(22,23,15,.3);border-radius:99px;padding:1mm 3mm}
.pl .u{margin-top:auto}
.pr{display:flex;flex-direction:column;gap:5mm;min-height:0}
.ill{flex:1;min-height:0;background:#e8e1d2;border-radius:3mm;display:flex;align-items:center;justify-content:center;padding:4mm}
.ill img{max-width:100%;max-height:100%;object-fit:contain}
.phs{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm;height:44mm}
.ph{background:#222 center/cover;border-radius:2mm}
/* explorations */
.xp{padding:16mm}
.xp h2{font-size:44pt;line-height:1;margin-top:3mm}
.xp .intro{max-width:200mm;margin-top:3mm;color:#3d3f35}
.xg{display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin-top:8mm}
.xc{background:#fff9;border:1px solid rgba(22,23,15,.12);border-radius:2.5mm;overflow:hidden;display:flex;flex-direction:column}
.th{height:30mm;background:#1b1a17 center/cover}
.th.seg{display:flex;align-items:center;justify-content:center;font-family:'Geist Mono',monospace;font-size:40pt;color:#ff4b3a;letter-spacing:.1em;background:#120f0e}
.xb{padding:3mm 3.5mm 3.5mm;display:flex;flex-direction:column;flex:1}
.xk{font-size:6.8pt;color:#76776b;display:flex;justify-content:space-between;text-transform:uppercase;letter-spacing:.05em}
.xk b{font-weight:400;color:#16170f}
.xc h4{font-family:'Instrument Serif',serif;font-weight:400;font-size:17pt;line-height:1.05;margin-top:1.5mm}
.xc p{font-size:8.3pt;line-height:1.35;margin-top:1mm;color:#3d3f35}
.xc .u{margin-top:auto;padding-top:2mm;font-size:6.6pt}
/* parcours */
.pa{display:grid;grid-template-columns:1.25fr 1fr;gap:14mm;padding:16mm}
.pa h2{font-size:40pt;line-height:1;margin:3mm 0 5mm}
.tl{list-style:none;padding:0}
.tl li{display:grid;grid-template-columns:24mm 1fr;gap:4mm;padding:4.2mm 0;border-top:1px solid rgba(22,23,15,.16)}
.tl .d{font-family:'Geist Mono',monospace;font-size:7.5pt;color:#76776b;padding-top:.6mm}
.tl h3{font-size:16pt;line-height:1.1}
.tl p{font-size:9.4pt;color:#3d3f35;margin-top:.6mm}
.side h3{font-family:'Geist Mono',monospace;font-size:7.5pt;letter-spacing:.1em;text-transform:uppercase;color:#76776b;margin:0 0 2mm}
.blk{margin-bottom:6mm}
.blk p{font-size:9pt}
.q{border-left:2px solid #2f5d50;padding-left:4mm;margin-bottom:4mm}
.q blockquote{font-family:'Instrument Serif',serif;font-size:12.5pt;line-height:1.25;font-style:italic}
.q figcaption{font-size:8pt;color:#3d3f35;margin-top:1.2mm}
.contact{background:#16170f;color:#f1ece1;border-radius:3mm;padding:6mm}
.contact h3{color:#a9aa9c}
.contact .big{font-family:'Instrument Serif',serif;font-size:22pt;line-height:1.1}
.contact p{font-size:9pt;margin-top:1.5mm}
'''

BODY = f'''
<section class="page cover"><div class="l">
<div class="kick">{L('Portfolio 2026 — Creative Technology · ESILV','Portfolio 2026 — Creative Technology · ESILV')}</div>
<h1>Pierre<em>Bénétreau</em></h1>
<p class="tag">{L('Élève-ingénieur en Creative Technology. Du mycélium au microcontrôleur : matériaux, électronique et IA, du prototype à la mesure.','Engineering student in Creative Technology. From mycelium to microcontroller: materials, electronics and AI, from prototype to measurement.')}</p>
<div class="meta"><b>{L('Recherche','Seeking')}</b><span>{L('Stage R&amp;D de 4 à 5 mois, dès avril 2027','4–5 month R&amp;D internship, from April 2027')}</span>
<b>Contact</b><span>benetreau7@gmail.com · 06 29 48 46 14</span>
<b>{L('En ligne','Online')}</b><span>gitworz.github.io · linkedin.com/in/pierre-benetreau</span></div>
</div><div class="r"></div></section>

{project('01', L('Projet principal 01 · ESILV · 2026–27','Main project 01 · ESILV · 2026–27'), 'Rugby', 'celium',
  L('Une sous-couche de terrain de rugby qui se cultive au lieu de s’extraire : mycélium, déchets agricoles et géométrie de métamatériau à la place des granulés de pneus.','A rugby-pitch shock pad that is grown, not extracted: mycelium, farm waste and metamaterial geometry instead of tyre crumb.'),
  L('Les terrains synthétiques reposent sur des granulés de pneus broyés. Rugbycelium les remplace par une dalle vivante à la fabrication, inerte à l’usage : du mycélium qui lie des fibres agricoles en un amortisseur modulaire. Dalle paramétrique (Fusion 360 × Python), trois éprouvettes comparées, protocole de caractérisation mécanique rédigé au format ACM.','Synthetic pitches sit on shredded-tyre crumb. Rugbycelium replaces it with a tile that is alive while it is made and inert once in use: mycelium binding farm fibres into a modular shock pad. Parametric tile (Fusion 360 × Python), three specimens compared, a mechanical characterisation protocol written in ACM format.'),
  [('3', L('éprouvettes comparées (A, B, C)','specimens compared (A, B, C)')), ('4', L('essais mécaniques','mechanical tests')), ('0', L('granulé de pneu','tyre crumb'))],
  [L('Bio-composites','Bio-composites'), L('Métamatériaux','Metamaterials'), 'Fusion 360 × Python', 'R&amp;D'],
  'rugbycelium', ['assets/img/rc-plaque-1.webp','assets/img/rc-eprouvettes.webp','assets/img/rc-labo.webp'], 'rugbycelium/')}

{project('02', L('Projet principal 02 · Biomédical · 2026','Main project 02 · Biomedical · 2026'), 'Clear', 'Beat',
  L('Un électrocardiogramme sans câble pour le bloc opératoire, dont un réseau de neurones retire les interférences sans toucher au battement.','A cable-free electrocardiogram for the operating room, with a neural network that removes interference without touching the heartbeat.'),
  L('Au bloc, bistouris électriques et moniteurs saturent les électrodes au moment où le tracé compte le plus. Le système capte le cœur sans câble jusqu’au patient (AD8232, XIAO ESP32-S3, Bluetooth Low Energy), puis un U-Net 1D entraîné sous PyTorch et exporté en ONNX rend un signal lisible en temps réel.','In the OR, electrosurgical units and monitors saturate the electrodes exactly when the trace matters most. The system picks up the heart with no cable to the patient (AD8232, XIAO ESP32-S3, Bluetooth Low Energy), then a 1D U-Net trained in PyTorch and exported to ONNX returns a readable signal in real time.'),
  [('0', L('câble vers le patient','cable to the patient')), ('1D', L('U-Net de débruitage','denoising U-Net')), ('BLE', L('transmission temps réel','real-time link'))],
  ['AD8232', 'XIAO ESP32-S3', 'PyTorch → ONNX', L('IA embarquée','Embedded AI')],
  'clearbeat', ['assets/img/ecg-trace.webp','assets/img/ecg-dashboard.webp','assets/img/ecg-batterie.webp'], 'clearbeat/')}

<section class="page xp">
<div class="kick">{L('Explorations · projets de cours','Explorations · course projects')}</div>
<h2>{L('Huit sujets, <em>une semaine chacun</em>.','Eight topics, <em>a week each</em>.')}</h2>
<p class="intro">{L('Des projets de cours menés en moins d’une semaine : électronique, PCB, embarqué, simulation, traitement d’image et back-end. Chacun a sa page interactive sur le site.','Course projects completed in under a week: electronics, PCBs, embedded, simulation, image processing and back end. Each one has its own interactive page on the site.')}</p>
<div class="xg">{''.join(xcard(c) for c in X)}</div>
<div class="pn">03</div></section>

<section class="page pa"><div>
<div class="kick">{L('Parcours','Path')}</div><h2>{L('D’où je viens, <em>où je vais</em>.','Where I come from, <em>where I’m going</em>.')}</h2>
<ul class="tl">
<li><span class="d">2025 — 2028</span><div><h3>ESILV</h3><p>{L('Cycle ingénieur, majeure Creative Technology. Intérêt pour les parcours Recherche et Start-up.','Engineering degree, Creative Technology major. Interested in the Research and Start-up tracks.')}</p></div></li>
<li><span class="d">2026</span><div><h3>{L('DeVinci Fablab — membre','DeVinci Fablab — member')}</h3><p>{L('Prototypes hardware : impression 3D, usinage CNC 4 axes, intégration électronique.','Hardware prototypes: 3D printing, 4-axis CNC machining, electronics integration.')}</p></div></li>
<li><span class="d">2024 — 2025</span><div><h3>EPF Engineering School</h3><p>{L('Président du Bureau des Sports, puis responsable partenariats du BDE.','President of the Sports Union, then partnerships manager of the Student Union.')}</p></div></li>
<li><span class="d">{L('Oct. 2023','Oct. 2023')}</span><div><h3>{L('NASA Space Apps Challenge — 48 h','NASA Space Apps Challenge — 48 h')}</h3><p>{L('Avec Alexandre Bernard, une IA qui prédit les reconnexions magnétiques provoquées par le vent solaire, à partir de données NASA ; restitution en anglais.','With Alexandre Bernard, an AI predicting magnetic reconnection driven by the solar wind, from NASA data; presented in English.')}</p></div></li>
<li><span class="d">2023 · 2024</span><div><h3>{L('Stages','Internships')}</h3><p>GALVA METAL, Groupe Louis · Le Fourgon (Angers)</p></div></li>
<li><span class="d">2022 — 2024</span><div><h3>{L('Classes préparatoires','Preparatory classes')}</h3><p>{L('Mathématiques, physique, sciences de l’ingénieur.','Mathematics, physics, engineering science.')}</p></div></li>
</ul></div>
<div class="side">
<div class="blk"><h3>{L('Distinction','Award')}</h3><p>{L('Prix Cahier des Charges — Konkours IBM du numérique (robot ramasseur de mégots sur les plages)','Specification Prize — IBM Digital Konkours (beach cigarette-butt collecting robot)')}</p></div>
<div class="blk"><h3>{L('Recommandations','Recommendations')}</h3>
<figure class="q"><blockquote>{L('« Sa volonté de travailler à l’intersection de différents domaines techniques, en combinant électronique, technologies de capteurs et applications biomédicales. »','“His willingness to work at the intersection of different technical fields, combining electronics, sensing technologies, and biomedical applications.”')}</blockquote><figcaption>Marc Teyssier, Ph.D. — {L('Directeur adjoint, Institute for Future Technologies','Deputy Director, Institute for Future Technologies')}</figcaption></figure>
<figure class="q"><blockquote>{L('« Sa capacité à porter un regard critique sur son propre travail, à identifier ses axes de progrès et à prendre l’initiative d’y remédier. »','“His ability to reflect critically on his own work, recognize areas for development, and take initiative in addressing them.”')}</blockquote><figcaption>Xiao Xiao, Ph.D. — {L('Directrice de l’IFT, responsable de la majeure Creative Technology','Director, IFT · Head of the Creative Technology major')}</figcaption></figure>
{L('<p style="font-size:7.5pt;color:#76776b">Citations traduites de l’anglais.</p>','')}</div>
<div class="contact"><h3>Contact</h3><div class="big">{L('Faisons pousser <em style="color:#8fc7ae">quelque chose</em>.','Let’s grow <em style="color:#8fc7ae">something</em>.')}</div>
<p>benetreau7@gmail.com · 06 29 48 46 14</p><p>gitworz.github.io · linkedin.com/in/pierre-benetreau</p></div>
</div><div class="pn">04</div></section>
'''

HTML = f'<!doctype html><html lang="fr" data-l="fr"><head><meta charset="utf-8"><title>Portfolio — Pierre Bénétreau</title><link rel="stylesheet" href="/assets/css/fonts.css"><style>{CSS}</style></head><body>{BODY}</body></html>'
open('/home/claude/pf/.pf.html', 'w').write(HTML)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        for lang, out in (('fr', 'Portfolio-Pierre-Benetreau.pdf'), ('en', 'Portfolio-Pierre-Benetreau-EN.pdf')):
            await pg.goto('http://localhost:8765/.pf.html')
            await pg.evaluate(f"document.documentElement.setAttribute('data-l','{lang}');document.documentElement.lang='{lang}';document.title={'\"Portfolio — Pierre Bénétreau\"'}")
            await pg.evaluate('document.fonts.ready')
            await pg.wait_for_timeout(800)
            await pg.pdf(path='/tmp/' + out, width='297mm', height='210mm', print_background=True, prefer_css_page_size=True)
        await b.close()
asyncio.run(main())
