# kettostudio

A kettostudio™ saját oldala. Statikus oldal, fordítás nincs: a `site/` mappa megy ki.

## Megnézés helyben
```
python3 -m http.server 8200 --directory site
```
Aztán a böngészőben: http://localhost:8200

## Felépítés
- `site/index.html`: a teljes oldal
- `site/css/stilus.css`: minden stílus; a színek, a margó és a mozgásgörbék a fájl elején, változókban
- `site/js/fo.js`: ez köti össze a részeket (nyitás, panelek, szakaszok, téma, hang)
- `site/js/nyito.js`: a kezdőkép (WebGL2), egyetlen lámpával: a fény végigmegy a krómból való néven, a név felrepül a fejlécbe, megjelenik a mondat; görgetésre a mondat egy kódsorba kerül, majd a fény a kódot kész weboldallá változtatja
- `site/js/forras.js`: a kódlap; az oldal saját sorai, köztük két élő szám, ami a fény helyét mutatja
- `site/img/katlan-{a,b,c,d}.webp`: a katlanborozo.hu nyitóképe négy képernyőarányra (1,55 / 1,2 / 0,72 / 0,43). Másik munkához ugyanilyen négy kép kell, és a cím az `index.html` `.cimsor` linkjében
- Már nem használt, törölhető fájlok (a billentyűzetes nyitóé): `site/js/{nevfal,felirat,gepelt}.js`, `site/img/billentyuk-1.webp`, `site/img/kod-*.webp`, `site/fonts/vt323-OFL.txt`
- `site/js/hang.js`, `hang-minta.js`: mechanikus billentyűhang, a fejléc hangszórójával kapcsolható; telefonon az első koppintás indítja (a görgetés nem elég), és az iPhone néma állásában is szól
- „Precizitás.” (`.szinpad`, `site/js/minta.js`): egy kitalált vendéglő kis oldala, amelyet a látogató élőben átállít (Betű, Szín, Mozgás, Hangulat). Első látásra egyszer magától végigmegy, az első érintésre megáll. Képek: `eszkozok/precizitas.py`, esti háttérhang: `eszkozok/hatter.py`
- „Néhány munkánk.” (`.galeria`, `site/js/galeria.js`): lapozható képsor, magától lép, szünet gombbal. Képek: `eszkozok/szakasz-kepek.py <források> galeria`
- Betűméretek: a `stilus.css` elején a `.t96 .t48 .t28 .t21 .t17` osztályok. Macen és iPhone-on (`html.sf`) a rendszer saját betűje, máshol Inter
- Falfelirat: a fotóra van festve, `eszkozok/szakasz-kepek.py <mappa> fal "első sor|második sor|harmadik sor"`; a szöveg az `index.html`-ben is szerepel (alt és rejtett cím)
- `site/js/uveg.js`: a menü és a kapcsolat üvegpaneljének fénytörő pereme
- `site/js/{dombor,domborzat}.js`: a háttér króm 2-esei (képletből, minden méretben sima éllel) és a króm név felülete

## Később bekerül
- Díjak: az `index.html` „Precizitás.” szakaszának végén egy kész, kikommentelt lista. Csak valódi, megkapott díj írható be.
- Portrék: az `index.html`-ben a „rólunk” szakasz után, a jelölt helyre.
- `eszkozok/`: a képek, a hang és a feliratalakok elkészítése (Python)

## Élesítés előtt még kell
- valódi elérhetőség (telefon, e-mail) és az űrlap bekötése: most csak jelzi, hogy előnézet
- impresszum és adatkezelési tájékoztató
- valódi munkák a mintaképek helyére
- a `noindex` sor kivétele az `index.html` fejéből, hogy a Google megtalálja

## Licencek
Lásd `THIRD-PARTY-NOTICES.md`.
