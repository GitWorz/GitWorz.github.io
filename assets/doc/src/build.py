import subprocess,sys
PRE=r'''\documentclass[10pt,a4paper]{article}
\usepackage[T1]{fontenc}\usepackage[utf8]{inputenc}
\usepackage[scaled=0.95]{helvet}\renewcommand{\familydefault}{\sfdefault}
\usepackage[a4paper,left=1.45cm,right=1.45cm,top=3.8cm,bottom=0.9cm]{geometry}
\usepackage{xcolor,tikz,enumitem,tabularx,array}
\usepackage[hidelinks,pdftitle={%(ptitle)s},pdfauthor={Pierre Bénétreau}]{hyperref}
\definecolor{navy}{HTML}{1F2A44}\definecolor{gold}{HTML}{B08D57}\definecolor{grey}{HTML}{6B7280}\definecolor{rule}{HTML}{D5DAE3}\definecolor{soft}{HTML}{CFD6E3}
\pagestyle{empty}\setlength{\parindent}{0pt}\color{navy}
\frenchspacing
\newcommand{\sect}[1]{\par\vspace{9pt}{\color{gold}\rule{6pt}{6pt}}\hspace{6pt}{\bfseries\small\MakeUppercase{#1}}\par\vspace{-3pt}{\color{rule}\rule{\linewidth}{0.6pt}}\par\vspace{2pt}}
\newcommand{\entry}[3]{{\bfseries #1}\ifx&#2&\else\ {\color{grey}#2}\fi\hfill{\small\color{grey}#3}\par}
\newcommand{\sub}[1]{{\small\itshape\color{grey}#1}\par\vspace{1pt}}
\setlist[itemize]{leftmargin=11pt,label={\color{gold}\textbullet},itemsep=0pt,topsep=1pt,parsep=0pt}
\newcommand{\gap}{\vspace{4.5pt}}
\begin{document}
\begin{tikzpicture}[remember picture,overlay]
\fill[navy] (current page.north west) rectangle ([yshift=-3.55cm]current page.north east);
\node[anchor=north west,inner sep=0,text width=13.5cm,align=left] at ([xshift=1.45cm,yshift=-0.55cm]current page.north west){%%
{\color{white}\fontsize{22}{24}\selectfont\bfseries Pierre Bénétreau}\\[5pt]
{\color{soft}\bfseries %(sub1)s}\\[1pt]{\color{soft}\bfseries %(sub2)s}\\[4pt]
{\color{white}\small Courbevoie (92400)\ \ {\color{grey}|}\ \ 06 29 48 46 14\ \ {\color{grey}|}\ \ \href{mailto:benetreau7@gmail.com}{benetreau7@gmail.com}}\\[1pt]
{\color{white}\small\href{https://www.linkedin.com/in/pierre-benetreau}{linkedin.com/in/pierre-benetreau}\ \ {\color{grey}|}\ \ \href{https://gitworz.github.io}{gitworz.github.io}}};
\begin{scope}
\clip ([xshift=-2.65cm,yshift=-1.75cm]current page.north east) circle (1.45cm);
\node at ([xshift=-2.65cm,yshift=-1.75cm]current page.north east){\includegraphics[width=2.9cm]{photo.jpg}};
\end{scope}
\draw[white,line width=2.2pt] ([xshift=-2.65cm,yshift=-1.75cm]current page.north east) circle (1.45cm);
\end{tikzpicture}%%
'''
FR=dict(lang='french',ptitle='CV Pierre Bénétreau',sub1=r'Élève-ingénieur en Creative Technology (ESILV)',sub2=r'Recherche de stage R\&D de 4 à 5 mois, dès avril 2027',body=r'''
\sect{Formation}
\entry{ESILV — École Supérieure d'Ingénieurs Léonard de Vinci}{}{sept. 2025 – juin 2028}\sub{Cycle ingénieur, majeure Creative Technology}
\entry{EPF Engineering School}{}{sept. 2024 – juil. 2025}\sub{Formation d'ingénieur}
\entry{CPGE — Classes Préparatoires aux Grandes Écoles}{}{sept. 2022 – juil. 2024}
\sect{Projets R\&D et réalisations techniques}
\entry{Rugbycelium — Bio-composites et métamatériaux}{}{\href{https://gitworz.github.io/rugbycelium/}{gitworz.github.io/rugbycelium}}
\begin{itemize}\item Conçu une sous-couche amortissante à base de mycélium et de substrats agricoles pour remplacer les granulés SBR des terrains synthétiques.
\item Rédigé une proposition de recherche (LaTeX, format ACM SIG) définissant le protocole de caractérisation mécanique du matériau.\end{itemize}\gap
\entry{ClearBeat — ECG sans fil biomédical}{}{\href{https://gitworz.github.io/clearbeat/}{gitworz.github.io/clearbeat}}
\begin{itemize}\item Développé l'architecture matérielle et logicielle d'acquisition sans fil (capteur AD8232, microcontrôleur XIAO ESP32-S3, Bluetooth Low Energy).
\item Couplé l'acquisition à un autoencodeur convolutionnel 1D (U-Net, PyTorch, export ONNX) pour débruiter les interférences électromagnétiques en bloc opératoire.\end{itemize}\gap
\entry{Conception PCB et systèmes embarqués (KiCad)}{}{\href{https://gitworz.github.io/\#explorations}{gitworz.github.io/\#explorations}}
\begin{itemize}\item Routé un testeur de capacité et déchargeur de batteries 18650 sur PCB 2 couches (MOSFET, AOP LM358, thermistance NTC, résistance shunt).
\item Réalisé des consoles portables sur PCB custom (XIAO ESP32-S3, OLED SSD1306, communication pair-à-pair ESP-NOW) et un compteur 2 digits (CD4033B, afficheurs 7 segments).\end{itemize}
\sect{Expériences et engagement associatif}
\entry{Membre — DeVinci Fablab}{Nantes}{mars 2026 – juil. 2026}
\begin{itemize}\item Conçu et fabriqué des prototypes hardware : impression 3D, usinage CNC 4 axes, intégration électronique.\end{itemize}\gap
\entry{Président — Bureau des Sports (BDS) EPF}{Saint-Nazaire}{mars 2025 – juin 2025}
\begin{itemize}\item Dirigé l'association sportive : gestion du budget, coordination des événements, encadrement de l'équipe du bureau.\end{itemize}\gap
\entry{Responsable Partenariats — Bureau des Étudiants (BDE) EPF}{Saint-Nazaire}{oct. 2024 – mars 2025}
\begin{itemize}\item Prospecté et négocié des partenariats entreprises pour financer les événements étudiants ; assuré le suivi des contrats sponsors.\end{itemize}\gap
\entry{Stagiaire — GALVA METAL, Groupe Louis}{Angers}{juil. 2024}
\entry{Stagiaire — Le Fourgon}{Angers}{juil. 2023}
\sect{Compétences}
{\small\begin{tabularx}{\linewidth}{@{}>{\bfseries}p{3.9cm}X@{}}
Électronique \& embarqué & KiCad (schématique, routage PCB), ESP32 / ESP32-S3, prototypage hardware\\
Mécanique \& fabrication & SolidWorks, Fusion 360, usinage CNC 4 axes, impression 3D\\
Matériaux \& R\&D & Caractérisation mécanique, bio-composites, expérimentation en laboratoire\\
Programmation \& IA & Python (analyse numérique, optimisation, machine learning), PyTorch, ONNX, LaTeX\\
\end{tabularx}}
\sect{Distinctions, langues et centres d'intérêt}
{\small\begin{tabularx}{\linewidth}{@{}>{\bfseries}p{3.9cm}X@{}}
Distinctions & Prix Cahier des Charges — Konkours IBM du numérique (robot ramasseur de mégots sur les plages)\\
Hackathon & NASA International Space Apps Challenge (2023, 48 h) — IA de prédiction des reconnexions magnétiques liées au vent solaire\\
Langues & Français (langue maternelle)\ \ {\color{grey}|}\ \ Anglais (professionnel)\ \ {\color{grey}|}\ \ Espagnol (notions)\\
Certifications & Permis B\ \ {\color{grey}|}\ \ Permis côtier\ \ {\color{grey}|}\ \ PSC1 (Premiers Secours Civiques de niveau 1)\\
Centres d'intérêt & Rugby (vice-champion de France inter-lycées)\ \ {\color{grey}|}\ \ Ski (niveau compétition)\ \ {\color{grey}|}\ \ Voile (catamaran niveau 4, stage dériveur aux Glénans)\ \ {\color{grey}|}\ \ Entrepreneuriat\ \ {\color{grey}|}\ \ Jeux vidéo compétitifs (top 80 mondial Fortnite, mode classé)\\
\end{tabularx}}
''')
EN=dict(lang='english',ptitle='Resume Pierre Bénétreau',sub1=r'Engineering student, Creative Technology major (ESILV, France)',sub2=r'Seeking a 4–5 month R\&D internship from April 2027',body=r'''
\sect{Education}
\entry{ESILV — Léonard de Vinci Graduate School of Engineering}{}{Sept. 2025 – June 2028}\sub{Master's-level engineering degree (Diplôme d'ingénieur), Creative Technology major}
\entry{EPF Engineering School}{}{Sept. 2024 – July 2025}\sub{Engineering programme}
\entry{CPGE — Classes Préparatoires aux Grandes Écoles}{}{Sept. 2022 – July 2024}\sub{Two-year intensive maths and physics programme preparing for the French engineering schools' entrance exams}
\sect{R\&D projects and technical work}
\entry{Rugbycelium — Bio-composites and metamaterials}{}{\href{https://gitworz.github.io/rugbycelium/}{gitworz.github.io/rugbycelium}}
\begin{itemize}\item Designed a shock-absorbing underlay made of mycelium and agricultural substrates to replace the SBR rubber crumb used in synthetic pitches.
\item Wrote a research proposal (LaTeX, ACM SIG format) defining the mechanical characterisation protocol for the material.\end{itemize}\gap
\entry{ClearBeat — Wireless biomedical ECG}{}{\href{https://gitworz.github.io/clearbeat/}{gitworz.github.io/clearbeat}}
\begin{itemize}\item Built the hardware and software architecture for wireless acquisition (AD8232 sensor, XIAO ESP32-S3 microcontroller, Bluetooth Low Energy).
\item Coupled acquisition with a 1D convolutional autoencoder (U-Net, PyTorch, ONNX export) to remove electromagnetic interference in the operating room.\end{itemize}\gap
\entry{PCB design and embedded systems (KiCad)}{}{\href{https://gitworz.github.io/\#explorations}{gitworz.github.io/\#explorations}}
\begin{itemize}\item Routed a capacity tester and discharger for 18650 batteries on a 2-layer PCB (MOSFET, LM358 op-amp, NTC thermistor, shunt resistor).
\item Built handheld consoles on custom PCBs (XIAO ESP32-S3, SSD1306 OLED, ESP-NOW peer-to-peer link) and a 2-digit counter (CD4033B, 7-segment displays).\end{itemize}
\sect{Experience and student leadership}
\entry{Member — DeVinci Fablab}{Nantes}{Mar. 2026 – July 2026}
\begin{itemize}\item Designed and built hardware prototypes: 3D printing, 4-axis CNC machining, electronics integration.\end{itemize}\gap
\entry{President — EPF Sports Union (BDS)}{Saint-Nazaire}{Mar. 2025 – June 2025}
\begin{itemize}\item Led the sports association: budget management, event coordination, managing the board team.\end{itemize}\gap
\entry{Partnerships Manager — EPF Student Union (BDE)}{Saint-Nazaire}{Oct. 2024 – Mar. 2025}
\begin{itemize}\item Prospected and negotiated corporate partnerships to fund student events; managed sponsor contracts.\end{itemize}\gap
\entry{Intern — GALVA METAL, Groupe Louis}{Angers}{July 2024}
\entry{Intern — Le Fourgon}{Angers}{July 2023}
\sect{Skills}
{\small\begin{tabularx}{\linewidth}{@{}>{\bfseries}p{3.9cm}X@{}}
Electronics \& embedded & KiCad (schematics, PCB routing), ESP32 / ESP32-S3, hardware prototyping\\
Mechanics \& fabrication & SolidWorks, Fusion 360, 4-axis CNC machining, 3D printing\\
Materials \& R\&D & Mechanical characterisation, bio-composites, laboratory experimentation\\
Programming \& AI & Python (numerical analysis, optimisation, machine learning), PyTorch, ONNX, LaTeX\\
\end{tabularx}}
\sect{Awards, languages and interests}
{\small\begin{tabularx}{\linewidth}{@{}>{\bfseries}p{3.9cm}X@{}}
Award & Specification Prize — IBM Digital Konkours (beach cigarette-butt collecting robot)\\
Hackathon & NASA International Space Apps Challenge (2023, 48 h) — AI predicting magnetic reconnection driven by the solar wind\\
Languages & French (native)\ \ {\color{grey}|}\ \ English (professional)\ \ {\color{grey}|}\ \ Spanish (basic)\\
Certifications & Driving licence (B)\ \ {\color{grey}|}\ \ Coastal boating licence\ \ {\color{grey}|}\ \ PSC1 first-aid certificate\\
Interests & Rugby (runner-up, French inter-high-school championship)\ \ {\color{grey}|}\ \ Competitive skiing\ \ {\color{grey}|}\ \ Sailing (catamaran level 4, Glénans dinghy course)\ \ {\color{grey}|}\ \ Entrepreneurship\ \ {\color{grey}|}\ \ Competitive gaming (top 80 worldwide, Fortnite ranked)\\
\end{tabularx}}
''')
for name,d in (('fr',FR),('en',EN)):
    tex=(PRE%d)+d['body']+'\n\\end{document}\n'
    open(f'/home/claude/cv/cv-{name}.tex','w').write(tex)
    r=subprocess.run(["pdflatex","-interaction=nonstopmode","-halt-on-error",f"cv-{name}.tex"],cwd="/home/claude/cv",capture_output=True,text=True)
    if r.returncode: print(r.stdout[-2500:]); sys.exit(1)
    subprocess.run(['pdflatex','-interaction=nonstopmode',f'cv-{name}.tex'],cwd='/home/claude/cv',capture_output=True)
print('ok')
