# Detyra me zgjidhje nga Hidraulika

Simulime interaktive me p5.js për 60 detyrat e përmbledhjes *Detyra me zgjidhje nga Hidraulika* (Universiteti i Prishtinës, Fakulteti i Inxhinierisë Mekanike, 2026).

Çdo detyrë ka figurën, një animacion, rrëshqitës për vlerat e dhëna dhe hapat e zgjidhjes që llogariten menjëherë. Faqja: https://drinramadani-code.github.io/skripta-hidraulike/ · lidhja për detyrën N është `#dN`, p.sh. https://drinramadani-code.github.io/skripta-hidraulike/#d17

Struktura:
- `index.html`, `css/style.css`: faqja
- `js/tasks.js`: të dhënat dhe llogaritjet e 60 detyrave
- `js/scenes.js`: skenat e animuara me p5.js
- `js/app.js`: navigimi, rrëshqitësit dhe KaTeX
- `figs/`: figurat e detyrave
- `lib/`: p5.js dhe KaTeX (kopje lokale)

Autor: Drin Ramadani

## Burimet dhe licenca

- Detyrat 1, 2, 9–17, 24, 27, 28, 35, 36, 43–45, 50 dhe 51, bashkë me figurat e tyre, janë nga *Ligjëratat e autorizuara* të lëndës Hidraulikë (FIM, Universiteti i Prishtinës). Ato mbeten nën të drejtat e autorëve të tyre dhe përdoren vetëm për qëllime mësimore, jo-komerciale.
- Kodi i platformës është nën licencën MIT; shih `LICENSE`.
- Inteligjenca artificiale: gjatë përgatitjes është përdorur Claude (Claude Opus 5.5, Anthropic) për kodin e simulimeve, kontrollin e llogaritjeve, detyrat plotësuese dhe disa figura (Detyrat 37, 46 dhe 60 me Claude Imagine).

## Literatura

1. Ligjëratat e autorizuara të lëndës Hidraulikë, Fakulteti i Inxhinierisë Mekanike, Universiteti i Prishtinës.
2. R. C. Hibbeler, *Fluid Mechanics in SI Units*, 2nd ed., Pearson, 2020.
3. C. T. Crowe, D. F. Elger, B. C. Williams, J. A. Roberson, *Engineering Fluid Mechanics*, 9th ed., John Wiley & Sons, 2009.

Detyrat 36 dhe 43 janë përshtatur nga [2], ndërsa detyrat 44 dhe 45 nga [3], me vlera të ndryshuara dhe në njësi SI.
