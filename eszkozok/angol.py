"""Az angol oldal (site/en/index.html) a magyarból. Futtatás: python3 eszkozok/angol.py
A magyar index.html az egyetlen forrás: abban szerkeszd az oldalt, a szövegpárokat itt. Ha egy magyar szöveg megváltozott
és nincs itt párja, vagy maradt magyar betű az angol oldalon, a szkript hibával megáll, és kiírja, mi hiányzik.
A falra festett felirat angol képei: python3 eszkozok/szakasz-kepek.py <forrásmappa> fal "Two of us.|From scratch.|A different eye." -en"""
import re,sys
GY=__file__.rsplit('/',2)[0] if '/' in __file__.rsplit('/',1)[0] else '.'
s=open(GY+'/site/index.html',encoding='utf-8').read()
s=re.sub(r'<!--.*?-->\n?','',s,flags=re.S)

# egész szövegek: (magyar, angol); ahol többször szerepel, ott mindenhol cserél
PAR=[
('<html lang="hu"','<html lang="en"'),
('kettostudio, egyedi weboldalak Sopronból','kettostudio, one of a kind websites from Sopron'),
('Kétfős stúdió Sopronban. Egyedi weboldalakat tervezünk és építünk.','A studio of two in Sopron, Hungary. We design and build one of a kind websites.'),
('Ugrás a tartalomra','Skip to content'),
('kettostudio, vissza az elejére','kettostudio, back to the top'),
('>kapcsolat<','>contact<'),('>bezárás<','>close<'),
('aria-label="hang"','aria-label="sound"'),('aria-label="sötét mód"','aria-label="dark mode"'),('aria-label="menü"','aria-label="menu"'),('aria-label="Menü"','aria-label="Menu"'),
('>mit csinálunk<','>what we do<'),('>munkáink<','>our work<'),('>rólunk<','>about us<'),('>hogyan dolgozunk<','>how we work<'),
('<a href="en/index.html" lang="en" hreflang="en">in english<','<a href="../index.html" lang="hu" hreflang="hu">magyarul<'),
('aria-label="Kapcsolat"','aria-label="Contact"'),
('Írjon nekünk,<br>ketten olvassuk.','Write to us,<br>we both read it.'),
('<label>név<','<label>name<'),('az Ön neve','your name'),('>telefonszám<','>phone number<'),('placeholder="+36"','placeholder="+"'),
('az Ön e-mail címe','your e-mail address'),('>üzenet<','>message<'),('milyen helyről van szó?','what kind of place is it?'),
('hogyan keressük?','how should we reach you?'),('>telefonon<','>by phone<'),('>e-mailben<','>by e-mail<'),('>küldés<','>send<'),
('Ez még előnézet, az üzenet nem megy el.','This is still a preview, the message is not sent.'),
('Ilyen is lehet egy weboldal.','A website can be like this.'),
('Ketten építjük mindegyiket, <b>üres lappal kezdve.</b>','Two of us build every one, <b>starting from a blank page.</b>'),
('Az ajánlatunk','Our offer'),
('Egy héten belül megmutatjuk az első változatot, mielőtt bármit fizetne.','Within a week we show you the first version, before you pay anything.'),
('>írjon nekünk<','>write to us<'),
('Ezt csináljuk.','What we do.'),
('<b>Megtervezzük, megírjuk és felépítjük.</b> Így mindig azzal beszél, <b>aki dolgozik rajta.</b>','<b>We design it, write it and build it.</b> So you always talk to <b>the person working on it.</b>'),
('Kéz egy weboldal tervét rajzolja','A hand sketching the plan of a website'),
('>Terv.<','>Design.<'),('<b>Először papíron.</b> A formát az Ön helye és a története adja.','<b>On paper first.</b> The shape comes from your place and its story.'),
('Nagy fehér betűk szürke felületen','Large white letters on a grey surface'),
('>Szöveg.<','>Words.<'),('<b>A szöveget is mi írjuk,</b> magyarul, németül vagy angolul.','<b>We write the text too,</b> in Hungarian, German or English.'),
('Kód egy sötét képernyőn, közelről','Code on a dark screen, up close'),
('>Kód.<','>Code.<'),('<b>Saját kóddal építjük.</b> Ezért fér bele fény, mélység és hang is, és közben a görgetés sem akad.','<b>Built with our own code.</b> It leaves room for light, depth and sound, and scrolling stays smooth.'),
('Táblagép és telefon napfényben, mindkettőn ugyanaz az oldal','A tablet and a phone in sunlight, the same page on both'),
('>Képernyők.<','>Screens.<'),('A legtöbben telefonról nyitják meg. <b>Ott ugyanazt kapják,</b> mint a nagy képernyőn.','Most people open it on a phone. <b>They get the same there</b> as on the big screen.'),
('Néhány munkánk.','Some of our work.'),('Munkák, oldalra lapozható','Our work, swipe sideways'),
('Laptop sötétben, a képernyőjén krómból való név','A laptop in the dark, a chrome name on its screen'),
('Krómból való betűk egészen közelről','Chrome letters very close up'),
('Első munka. <span>Minta.</span>','First project. <span>Sample.</span>'),
('Telefon, rajta egy weboldal nyitómondata','A phone showing the opening line of a website'),
('Üvegcsepp egy mondat végén, közelről','A glass drop at the end of a sentence, up close'),
('Második munka. <span>Minta.</span>','Second project. <span>Sample.</span>'),
('Asztali gép fehér falnál, a képernyőjén üveglencse nyílik ki, mögötte kód','A desktop computer by a white wall, a glass lens opening on its screen with code behind it'),
('Az üveglencse pereme közelről, rajta a kód színei','The rim of the glass lens up close, with the colours of the code on it'),
('Harmadik munka. <span>Minta.</span>','Third project. <span>Sample.</span>'),
('A következő<br>lehet az Öné.','The next one<br>could be yours.'),
('aria-label="Lapozás"','aria-label="Slides"'),
*[(f'aria-label="{i}. kép"',f'aria-label="slide {i}"') for i in(1,2,3,4)],
('aria-label="a lapozás megállítása" data-indit="a lapozás indítása"','aria-label="pause the slides" data-indit="play the slides"'),
('Betű. Szín. Mozgás. Hangulat.','Type. Colour. Motion. Mood.'),('>Precizitás.<','>Precision.<'),
('<b>Minden helynél újra kitaláljuk.</b> Ez egy kitalált vendéglő oldala. <b>Írja be a saját helye nevét,</b> állítsa át, és nézze meg az Önét.','<b>We start over for every place.</b> This is the page of an imaginary restaurant. <b>Type in the name of your own place,</b> change the settings, and see yours.'),
('>A helye neve<','>Your place<'),
('</i>Betű<','</i>Type<'),('Ebből derül ki, <b>milyen helyre érkeztek,</b> mielőtt egy szót is elolvasnának.','It tells people <b>what kind of place this is</b> before they read a word.'),
('aria-label="betű"','aria-label="type"'),('>Talpas<','>Serif<'),('>Keskeny<','>Narrow<'),('>Széles<','>Wide<'),('>Finom<','>Fine<'),
('</i>Szín<','</i>Colour<'),('<b>Az Ön falaiból, étlapjából vagy cégtáblájából</b> vesszük.','We take it <b>from your walls, your menu or your sign.</b>'),
('aria-label="szín"','aria-label="colour"'),('>bordó<','>burgundy<'),('>homok<','>sand<'),('>olíva<','>olive<'),('>kék<','>blue<'),
('</i>Mozgás<','</i>Motion<'),('<b>Annyi, amennyi jólesik.</b> Telefonon is ugyanilyen sima.','<b>As much as feels right.</b> Just as smooth on a phone.'),
('aria-label="mozgás"','aria-label="motion"'),('>Nyugodt<','>Calm<'),('>Kinyíló<','>Opening<'),('>Betűnként<','>By letter<'),
('</i>Hangulat<','</i>Mood<'),('<b>Délben világos, este lámpafényes.</b> Az oldal tudhatja, hány óra van.','<b>Bright at noon, lamplit at night.</b> A page can know what time it is.'),
('aria-label="hangulat"','aria-label="mood"'),('>Nappal<','>Day<'),('>Este<','>Night<'),
('Egy kitalált vendéglő weboldala: Négy szék, a kiválasztott beállításokkal','The website of an imaginary restaurant: Four Chairs, with the chosen settings'),
('Négy szék','Four Chairs'),('>étlap<','>menu<'),('>borok<','>wines<'),('>hol vagyunk<','>find us<'),
('Reggeli és ebéd nyolctól háromig, ablak mellett.','Breakfast and lunch from eight to three, by the window.'),('Vacsora és bor. Ötkor gyújtunk lámpát.','Dinner and wine. We light the lamps at five.'),('>asztalfoglalás<','>book a table<'),
('aria-label="Rólunk"','aria-label="About us"'),
('Íróasztal sötét falnál, a képernyőn a mi oldalunk, a falra festve: Ketten. Nulláról. Más szemmel.','A desk by a dark wall, our page on the screen, painted on the wall: Two of us. From scratch. A different eye.'),
('Fehér gép fehér állványon, a képernyőn a mi oldalunk, a falra festve: Ketten. Nulláról. Más szemmel.','A white computer on a white stand, our page on the screen, painted on the wall: Two of us. From scratch. A different eye.'),
('Ketten. Nulláról. Más szemmel.','Two of us. From scratch. A different eye.'),
('A jelünk és a nevünk tárgyakon','Our mark and our name on objects'),
('Kézben tartott fekete névjegy, a közepén egyetlen kerek nyílás','A black business card held in a hand, with a single round opening in the middle'),
('Fekete boríték ezüst 2-essel','A black envelope with a silver 2'),
('Éjszakai villamosmegálló, a világító táblán kétszer a nevünk: vékonyan és vastagon','A tram stop at night, our name twice on the lit panel: thin and bold'),
('Húsz változat.','Twenty versions.'),('<b>Ennyi készült ebből az oldalból,</b> mire ilyen lett.','<b>That is how many we made of this page</b> before it looked like this.'),
('Fekete háttér, a név apró fénypontokból','A black background, the name made of tiny points of light'),
('Világos kőtér felülről, két sétáló emberrel','A pale stone square from above, two people walking'),
('Kerek képkivágásban kód, mellette négy keskeny szó','Code in a round frame, four narrow words beside it'),
('Sötét billentyűzet fölött üvegből való kettes','A glass figure 2 above a dark keyboard'),
('A mostani nyitás: a mondat pontja üveglencsévé nő, mögötte kód','The current opening: the full stop grows into a glass lens with code behind it'),
('data-cimke="Így épül fel az oldal" data-allj="megállítás" data-indit="lejátszás" data-ujra="lejátszás elölről" data-zar="bezárás"','data-cimke="How this page is built" data-allj="pause" data-indit="play" data-ujra="play from the start" data-zar="close"'),
('nézze meg, hogyan épül fel','watch it being built'),
('aria-label="20. változat, a mostani"','aria-label="version 20, the current one"'),
*[(f'aria-label="{i}. változat"',f'aria-label="version {i}"') for i in(8,12,14,17)],
('Így dolgozunk.','How we work.'),
('>Beszélgetünk.<','>We talk.<'),('Felhívjuk, vagy elmegyünk Önhöz. Megnézzük a helyet, és ha kell, fotózunk is.','We call you or come to you. We look at the place, and take photos if they are needed.'),
('>Első változat.<','>First version.<'),('Egy héten belül küldünk egy linket. Megnézheti telefonon, a vendégei szemével.','Within a week we send you a link. Look at it on your phone, through your guests’ eyes.'),
('>Javítás.<','>Changes.<'),('Amit kér, átírjuk. 2 kör javítás benne van az árban.','We rewrite what you ask for. 2 rounds of changes are included in the price.'),
('>Indulás.<','>Launch.<'),('Feltesszük a saját címére, és beállítjuk a Google-térképen is.','We put it on your own address and set it up on Google Maps too.'),
('Dolgozzunk együtt.','Let’s work together.'),('fotók: Unsplash','photos: Unsplash'),
]
hiany=[a for a,_ in PAR if a not in s]
# hosszabb szöveg előbb, hogy a rövid ne vágjon bele
for a,b in sorted(PAR,key=lambda x:-len(x[0])):s=s.replace(a,b)
# a falra festett felirat angol képei, és minden út egy mappával feljebb
s=re.sub(r'img/(asztal|asztalall|feher|feherall)-([01])\.webp',r'img/\1-en-\2.webp',s)
s=re.sub(r'(?<=["\s])(img|css|js|fonts)/',r'../\1/',s).replace('href="favicon.svg"','href="../favicon.svg"')
s=re.sub(r'<link rel="alternate"[^>]*>','<link rel="alternate" hreflang="hu" href="../index.html">',s)
s=s.replace('<!DOCTYPE html>\n','<!DOCTYPE html>\n<!-- Generált fájl: a magyar index.html-ből készíti az eszkozok/angol.py. -->\n',1)
torzs=s.split('-->',1)[1].replace('magyarul','')
maradt=[x.strip()[:90] for x in re.split(r'[<>]',torzs) if re.search('[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]',x)]
if hiany or maradt:sys.exit('Nincs meg a magyar oldalon: '+'\n  '.join(['',*hiany])+'\nMagyarul maradt: '+'\n  '.join(['',*maradt]))
import os
os.makedirs(GY+'/site/en',exist_ok=True)
open(GY+'/site/en/index.html','w',encoding='utf-8').write(s)
print('site/en/index.html kész,',len(PAR),'szövegpár')
