# gitworz.github.io — Pierre Bénétreau

Portfolio statique, hébergé sur GitHub Pages. Aucune étape de build : HTML, CSS et modules ES natifs.

## Structure

```
index.html                 Accueil : hero (maille d'essai de charge), approche, index des travaux, profil, références, contact
rugbycelium/index.html     Projet 01
ecg/index.html             Projet 02
hardware/index.html        Projet 03
abat-jour/index.html       Projet 04 (images et rapport PDF dans abat-jour/)
jukebox/                   Outil de classe indépendant (non lié au portfolio)

assets/css/base.css        Polices, tokens, grille 12 colonnes, en-tête, composants, curseur, transitions, lightbox
assets/css/home.css        Accueil
assets/css/project.css     Gabarit des pages projets + modules spécifiques
assets/js/boot.js          Script de <head> : langue, classes js/motion, état de transition, filet de sécurité
assets/js/main.js          Point d'entrée (charge les démos à la demande)
assets/js/modules/         Coquille partagée : i18n, Lenis, en-tête, transitions, révélations, curseur, aimants, lightbox, aperçu, typo, ScrollTrigger
assets/js/demos/           Éléments interactifs : maille (hero), mycélium, ECG, dalle paramétrique, 7 segments, anneaux
assets/vendor/             GSAP + ScrollTrigger, Lenis (copies locales)
assets/fonts/              Archivo (variable, wght + wdth) et JetBrains Mono, auto-hébergées (OFL)
```

## Conventions

- Bilingue : chaque texte existe en `lang="fr"` et `lang="en"` ; la langue active est sur `<html data-l>` et mémorisée (`localStorage: pb-lang`).
- Animations : `transform` et `opacity` uniquement ; tout est désactivé avec `prefers-reduced-motion`.
- Révélations : `data-reveal` (fondu), `data-reveal="lines"` (lignes masquées `.ln > span`), `data-reveal="media"` (rideau).
- Images agrandissables : `data-zoom` sur la `<figure>`.
- Touche **G** : affiche la grille 12 colonnes.

## Test en local

```
python3 -m http.server 8000
```
puis http://localhost:8000
