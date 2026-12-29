# kettostudio

A kettostudio™ saját oldala. Statikus oldal, fordítás nincs: a `site/` mappa megy ki.

## Megnézés helyben
```
python3 -m http.server 8200 --directory site
```
Aztán a böngészőben: http://localhost:8200

## Felépítés
- `site/index.html`: a teljes magyar oldal, ez az egyetlen forrás
- `site/en/index.html`: az angol oldal, generált. Ha a magyar szöveg változik: a párját írd át az `eszkozok/angol.py`-ban, majd `python3 eszkozok/angol.py`. Ha valami lefordítatlan maradt, a szkript megáll és kiírja
- `site/css/stilus.css`: minden stílus; a színek, a margó és a mozgásgörbék a fájl elején, változókban
- `site/js/fo.js`: ez köti össze a részeket (nyitás, panelek, szakaszok, téma, hang)
- `site/js/nyito.js`: a kezdőkép (WebGL2), egyetlen lámpával: a fény végigmegy a krómból való néven, és a név ott marad. Görgetésre felmegy a fejlécbe, a helyén megjelenik a mondat, aztán a kamera a mondat pontjába közelít: a pont üvegcseppé nő, és rajta át megnyílik a kód (`site/img/kod-*.webp`). Aki 5 másodpercig nem nyúl semmihez, annak a fény még egyszer végigfut a néven
- A lezárás (`.zaro`): ugyanaz a `nyito.js` visszafelé. A lap felhúzódik, alatta ott a kód, és a görgetés visszazárja a „Dolgozzunk együtt.” pontjába. Csak akkor töltődik, amikor már közel járnak hozzá; WebGL vagy mozgás nélkül egyszerűen ott a mondat (`.zaro.allo`)
- „Húsz változat.” (`.valtozatok`): az oldal korábbi változatainak képei (`site/img/valt*.webp`). Új változatnál a szám és az utolsó kép is változik
- „nézze meg, hogyan épül fel” (`.epito`, `site/js/epul.js`): a gomb üres lappá nő, és azon négy lépésben (Terv. Szöveg. Kód. Képernyők.) felépül az oldal, két név nélküli egérrel. Csak gombnyomásra indul, és csak akkor töltődik le, amikor már közel járnak hozzá. Nem felvétel: a mostani szakaszok másolatából, a valódi méretekből számol, ezért ha az oldal változik, a jelenet magától követi. Egyetlen függvény rajzolja (`rajzol(t)`), az idők a fájl elején vannak; a négy szó az „Így dolgozunk.” alatti `.lista h3` szövege
- Már nem használt, törölhető fájlok (a billentyűzetes nyitóé): `site/js/{nevfal,felirat,gepelt}.js`, `site/img/billentyuk-1.webp`, `site/fonts/vt323-OFL.txt`, és a kivett címke képe: `site/img/cimke-*.webp`
- `site/js/hang.js`, `hang-minta.js`: mechanikus billentyűhang, alapból néma, a fejléc hangszórójával kapcsolható; telefonon az első koppintás indítja (a görgetés nem elég), és az iPhone néma állásában is szól
- „Precizitás.” (`.szinpad`, `site/js/minta.js`): egy kitalált vendéglő kis oldala, amelyet a látogató élőben átállít (Betű, Szín, Mozgás, Hangulat), és beírhatja a saját helye nevét; a név csak a böngészőben él, sehová nem kerül. Sötét témában is világos szakasz. Első látásra egyszer magától végigmegy, az első érintésre megáll. Képek: `eszkozok/precizitas.py`, esti háttérhang: `eszkozok/hatter.py`
- „Néhány munkánk.” (`.galeria`, `site/js/galeria.js`): lapozható képsor, magától lép, szünet gombbal. Képek: `eszkozok/kepernyo.js` lefotózza a saját oldalunkat, az `eszkozok/szakasz-kepek.py <források> kepernyo` és `galeria` teszi a készülékek képernyőjére
- Betűméretek: a `stilus.css` elején a `.t96 .t48 .t28 .t21 .t17` osztályok. Macen és iPhone-on (`html.sf`) a rendszer saját betűje, máshol Inter
- Falfelirat: a fotóra van festve, `eszkozok/szakasz-kepek.py <mappa> fal "első sor|második sor|harmadik sor"`; a szöveg az `index.html`-ben is szerepel (alt és rejtett cím); az angol képek: ugyanez, a végén `-en`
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
