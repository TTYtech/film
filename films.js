// slovenski naslov|izvirni naslov|leto|minute|zvrsti|za otroke|IMDb id|opis
// Zvrsti: a animirani, k komedija, p akcija in pustolovščina, f fantazija in ZF, t triler in drama, s slovenski
const FILMS=`
Kung Fu Panda||2008|90|ak|1|0441773|Nerodni panda Po po naključju postane izbrani zmajev bojevnik.
Kung Fu Panda 2||2011|91|ak|1|1302011|Po se spopade s pavom, ki hoče z orožjem uničiti kung fu.
Kung Fu Panda 3||2016|95|ak|1|2267968|Po najde pravega očeta in celo vas lenih pand.
Kung Fu Panda 4||2024|94|ak|1||Po išče naslednika in naleti na čarovnico, ki se spreminja v kogar koli.
Avtomobili|Cars|2006|117|ak|1|0317219|Nadobudni dirkač obtiči v pozabljenem mestecu ob cesti 66.
Avtomobili 2|Cars 2|2011|106|ak|1|1216475|Dirka okoli sveta, na kateri vlečno vozilo po pomoti postane vohun.
Avtomobili 3|Cars 3|2017|102|a|1|3606752|Strela McQueen dokazuje, da še ni za staro šaro.
Shrek||2001|90|ak|1|0126029|Zelenec hoče nazaj svoje močvirje, dobi pa osla in princeso.
Shrek 2||2004|93|ak|1|0298148|Shrek gre na kosilo k tastu in tašči, ki sta kralj in kraljica.
Obuti maček|Puss in Boots|2011|90|ak|1|0448694|Maček z mečem lovi čarobni fižol in zlata jajca.
Obuti maček: Zadnja želja|Puss in Boots: The Last Wish|2022|102|ap|0||Mačku ostane samo še eno od devetih življenj.
Kako izuriti svojega zmaja|How to Train Your Dragon|2010|98|af|1|0892769|Mladi Viking se spoprijatelji z zmajem, ki bi ga moral ubiti.
Kako izuriti svojega zmaja 2|How to Train Your Dragon 2|2014|102|af|1|1646971|Mladi jezdec in njegov zmaj odkrijeta skrivni zmajev svet.
Ledena doba|Ice Age|2002|81|ak|1|0268380|Mamut, lenivec in sabljezobi tiger vračajo človeškega dojenčka.
Ledena doba 2|Ice Age: The Meltdown|2006|91|ak|1||Led se topi, druščina pa beži pred poplavo.
Ledena doba 3|Ice Age: Dawn of the Dinosaurs|2009|94|ak|1|1080016|Pod ledom živi še cel svet dinozavrov.
Madagaskar|Madagascar|2005|86|ak|1|0351283|Razvajene živali iz newyorškega živalskega vrta pristanejo v divjini.
Madagaskar 2|Madagascar: Escape 2 Africa|2008|89|ak|1|0479952|Pingvini popravijo letalo, a le do Afrike.
Svet igrač|Toy Story|1995|81|ak|1|0114709|Igrače oživijo, ko ljudi ni zraven, kavboj pa dobi tekmeca.
Svet igrač 3|Toy Story 3|2010|103|ak|1|0435761|Andy gre na fakulteto, igrače pa po pomoti v vrtec.
Reševanje malega Nema|Finding Nemo|2003|100|a|1|0266543|Prestrašen oče preplava ocean, da bi našel sina.
Pošasti iz omare|Monsters, Inc.|2001|92|ak|1|0198781|Pošasti zbirajo otroške krike, dokler se ena deklica ne prestraši.
Neverjetni|The Incredibles|2004|115|ap|1|0317705|Upokojeni superjunaki živijo kot čisto običajna družina.
Neverjetni 2|Incredibles 2|2018|118|ap|1|3606756|Mama rešuje svet, oče pa preživlja dneve z dojenčkom.
Ratatouille||2007|111|ak|1|0382932|Podgana s kuharskim talentom zavzame pariško restavracijo.
WALL-E|WALL·E|2008|98|af|1|0910970|Zadnji robot na Zemlji pospravlja smeti in se zaljubi.
V višave|Up|2009|96|a|1|1049413|Godrnjav vdovec odleti v džunglo s hišo na balonih.
Vrvež v moji glavi|Inside Out|2015|94|ak|1|2096673|Pet čustev upravlja glavo deklice, ki se je preselila.
Vrvež v moji glavi 2|Inside Out 2|2024|96|ak|1||V glavi najstnice se vselijo nova čustva, prva med njimi tesnoba.
Coco||2017|105|af|1|2380307|Deček, ki obožuje glasbo, zaide v deželo mrtvih.
Zootropolis|Zootopia|2016|108|ak|1|2948356|Zajklja policistka in lisjak prevarant rešujeta skupen primer.
Ledeno kraljestvo|Frozen|2013|102|af|1|2294629|Ana išče sestro, ki je deželo zavila v večno zimo.
Vaiana|Moana|2016|107|af|1|3521164|Poglavarjeva hči odpluje rešit svoj otok s polbogom Mauijem.
Zlatolaska|Tangled|2010|100|af|1|0398286|Dekle z 20 metrov lasmi prvič zapusti svoj stolp.
Levji kralj|The Lion King|1994|89|a|1|0110357|Levček Simba mora prevzeti mesto, ki mu ga je vzel stric.
Aladin|Aladdin|1992|90|af|1|0103639|Ulični tatič najde svetilko in duha, ki izpolni tri želje.
Mulan||1998|88|ap|1|0120762|Dekle se preobleče v vojaka, da bi obvarovalo očeta.
Lilo in Stitch|Lilo & Stitch|2002|85|ak|1|0275847|Deklica posvoji psa, ki v resnici sploh ni pes.
Razbijač Ralph|Wreck-It Ralph|2012|101|ak|1|1772341|Negativec iz videoigre ima dovolj tega, da je negativec.
Veliki junak 6|Big Hero 6|2014|102|ap|1|2245084|Mladi genij in napihljivi robot sestavita ekipo junakov.
Jaz, baraba|Despicable Me|2010|95|ak|1|1323594|Zlobnež hoče ukrasti Luno, na poti pa so mu tri deklice.
Jaz, baraba 2|Despicable Me 2|2013|98|ak|1|1690953|Nekdanji zlobnež Gru dela za dobre.
Minioni|Minions|2015|91|ak|1|2293640|Rumeni pomočniki iščejo novega, čim slabšega šefa.
Skrivno življenje hišnih ljubljenčkov|The Secret Life of Pets|2016|87|ak|1|2709768|Kaj počnejo živali, ko greš v službo.
Megaum|Megamind|2010|95|ak|1|1001526|Superzlobnež končno zmaga in ne ve, kaj bi sam s sabo.
Krudovi|The Croods|2013|98|ak|1|0481499|Jamska družina mora prvič v življenju iz jame.
Rio||2011|96|ak|1|1436562|Udomačena ara odkrije Brazilijo, čeprav ne zna leteti.
Hotel Transilvanija|Hotel Transylvania|2012|91|ak|1|0837562|Drakula vodi hotel za pošasti, ko se vanj izgubi človek.
Oblačno z mesnimi kroglicami|Cloudy with a Chance of Meatballs|2009|90|ak|1|0844471|Izumitelj naredi stroj, zaradi katerega dežuje hrana.
Lego film|The Lego Movie|2014|100|ak|1|1490017|Povprečen gradbinec naj bi rešil svet iz kock.
Spider-Man: Novi svet|Spider-Man: Into the Spider-Verse|2018|117|ap|0||Miles spozna Spider-Mane iz vseh mogočih svetov.
Čudežno potovanje|Spirited Away|2001|125|af|0|0245429|Deklica dela v kopališču duhov, da bi rešila starša.
Moj sosed Totoro|My Neighbor Totoro|1988|86|af|1|0096283|Sestri na podeželju spoznata velikega gozdnega duha.
Kokoši na begu|Chicken Run|2000|84|ak|1|0120630|Kokoši načrtujejo velik pobeg s farme.
Ples malih nog|Happy Feet|2006|108|ak|1|0366548|Pingvin, ki ne zna peti, zna pa plesati.
Klaus||2019|96|ak|1||Najslabši poštar na svetu spozna samotnega izdelovalca igrač.
Luca||2021|95|a|1||Morska pošast preživi poletje v italijanskem mestecu.
Encanto||2021|102|af|1||V čarobni družini je samo Mirabel brez posebnega daru.
Duša|Soul|2020|100|af|1||Učitelj glasbe zaide tja, kjer nastajajo duše.
Divji robot|The Wild Robot|2024|102|af|1||Robotka na samotnem otoku vzgoji gosko.
Super Mario Bros. Film|The Super Mario Bros. Movie|2023|92|ap|1||Vodovodarja iz Brooklyna padeta v Gobje kraljestvo.
Sam doma|Home Alone|1990|103|k|1|0099785|Družina odpotuje na počitnice in pozabi na Kevina.
Sam doma 2|Home Alone 2: Lost in New York|1992|120|k|1|0104431|Kevin je spet sam, tokrat v New Yorku.
Harry Potter in kamen modrosti|Harry Potter and the Sorcerer's Stone|2001|152|fp|1|0241527|Deček izve, da je čarovnik, in odpotuje na Bradavičarko.
Harry Potter in jetnik iz Azkabana|Harry Potter and the Prisoner of Azkaban|2004|141|fp|0|0304141|Iz čarovniškega zapora je pobegnil nevaren jetnik.
Paddington||2014|95|k|1|1109624|Medvedek iz Peruja išče dom v Londonu.
Paddington 2||2017|103|k|1|4468740|Medvedek se znajde v zaporu in očara kuharja.
Jumanji||1995|104|pf|0|0113497|Namizna igra, ki v dnevno sobo spusti džunglo.
Jumanji: Dobrodošli v džungli|Jumanji: Welcome to the Jungle|2017|119|pk|0|2283362|Najstniki se znajdejo v videoigri in v napačnih telesih.
Noč v muzeju|Night at the Museum|2006|108|kf|1|0477347|Nočni čuvaj odkrije, da eksponati ponoči oživijo.
Čarli in tovarna čokolade|Charlie and the Chocolate Factory|2005|115|fk|1|0367594|Pet otrok dobi vstopnico v najbolj čudno tovarno na svetu.
Matilda||1996|102|kf|1|0117008|Bistra deklica s posebnimi močmi ustavi grozno ravnateljico.
Beethoven||1992|87|k|1|0103786|Ogromen bernardinec postavi družino na glavo.
E.T. Vesoljček|E.T. the Extra-Terrestrial|1982|115|f|1|0083866|Deček v lopi skriva izgubljenega vesoljčka.
Zgodbe iz Narnije: Lev, čarovnica in omara|The Chronicles of Narnia: The Lion, the Witch and the Wardrobe|2005|143|fp|1|0363771|Skozi omaro v deželo, kjer je vedno zima.
Wonka||2023|116|fk|1||Kako je mladi izumitelj sladkarij prišel do svoje tovarne.
Ježek Sonic|Sonic the Hedgehog|2020|99|kp|1||Najhitrejši modri jež beži pred norim znanstvenikom.
Očka v krilu|Mrs. Doubtfire|1993|125|k|0|0107614|Ločen oče se preobleče v varuško, da bi bil z otroki.
Past za starše|The Parent Trap|1998|128|k|1|0120783|Dvojčici se spoznata na taboru in zamenjata vlogi.
Nazaj v prihodnost|Back to the Future|1985|116|fk|0|0088763|Marty se z avtom odpelje v leto 1955 in zmoti starša.
Nazaj v prihodnost 2|Back to the Future Part II|1989|108|fk|0|0096874|Tokrat v prihodnost, kjer deske lebdijo.
Jurski park|Jurassic Park|1993|127|pf|0|0107290|Zabaviščni park z živimi dinozavri. Kaj bi šlo lahko narobe?
Jurski svet|Jurassic World|2015|124|pf|0|0369610|Park je končno odprt, nova zver pa pobegne.
Indiana Jones: Lov za izgubljenim zakladom|Raiders of the Lost Ark|1981|115|p|0|0082971|Arheolog z bičem prehiteva naciste na poti do skrinje.
Indiana Jones in zadnji križarski pohod|Indiana Jones and the Last Crusade|1989|127|pk|0|0097576|Indy išče sveti gral in svojega očeta.
Vojna zvezd: Novo upanje|Star Wars: Episode IV - A New Hope|1977|121|fp|0|0076759|Kmečki fant reši princeso in napade Zvezdo smrti.
Imperij vrača udarec|Star Wars: Episode V - The Empire Strikes Back|1980|124|fp|0|0080684|Luke se uri pri Jodi, Imperij pa zapira obroč.
Gospodar prstanov: Bratovščina prstana|The Lord of the Rings: The Fellowship of the Ring|2001|178|fp|0|0120737|Hobit mora uničiti prstan, ki si ga želijo vsi.
Hobit: Nepričakovano potovanje|The Hobbit: An Unexpected Journey|2012|169|fp|0|0903624|Bilbo gre z 13 škrati nad zmaja.
Pirati s Karibov|Pirates of the Caribbean: The Curse of the Black Pearl|2003|143|pf|0|0325980|Kapitan Jack Sparrow hoče nazaj svojo ladjo.
Vitez teme|The Dark Knight|2008|152|pt|0|0468569|Batman dobi nasprotnika, ki ga zanima samo kaos.
Matrica|The Matrix|1999|136|fp|0|0133093|Heker izve, da svet, v katerem živi, ni resničen.
Izvor|Inception|2010|148|ft|0|1375666|Tatovi vdirajo v sanje in sanje znotraj sanj.
Medzvezdje|Interstellar|2014|169|f|0|0816692|Oče odleti skozi črvino iskat nov dom za človeštvo.
Marsovec|The Martian|2015|141|f|0|3659388|Astronavt ostane sam na Marsu in posadi krompir.
Gladiator||2000|155|p|0|0172495|Izdani general se v areni vrača po maščevanje.
Umri pokončno|Die Hard|1988|131|pt|0|0095016|En policist, ena stolpnica, polno teroristov, božič.
Terminator 2: Sodni dan|Terminator 2: Judgment Day|1991|137|pf|0|0103064|Terminator se vrne, tokrat kot varuh.
Misija: Nemogoče|Mission: Impossible|1996|110|pt|0|0117060|Izdani agent mora dokazati, da ni krtica.
Misija: Nemogoče – Izpad|Mission: Impossible - Fallout|2018|147|pt|0|4912910|Ethan Hunt lovi ukraden plutonij in teče po strehah.
Top Gun: Maverick||2022|130|p|0||Legendarni pilot uri mlade za skoraj nemogočo nalogo.
Pobesneli Max: Cesta besa|Mad Max: Fury Road|2015|120|p|0|1392190|Dveurni pregon po puščavi, skoraj brez postanka.
Maščevalci|The Avengers|2012|143|pf|0|0848228|Superjunaki se morajo najprej nehati prepirati.
Varuhi galaksije|Guardians of the Galaxy|2014|121|fk|0|2015381|Pet izmečkov, rakun in drevo rešujejo galaksijo.
Iron Man||2008|126|pf|0|0371746|Bogataš v jami sestavi oklep in postane junak.
Thor: Ragnarok||2017|130|pk|0|3501632|Thor brez kladiva pristane v areni s Hulkom.
Avatar||2009|162|fp|0|0499549|Vojak v tujem telesu se zaljubi v svet Pandore.
Možje v črnem|Men in Black|1997|98|kf|0|0119654|Agenta pazita na vesoljce, ki živijo med nami.
Hitri in drzni|The Fast and the Furious|2001|106|p|0|0232500|Policist se vrine med ulične dirkače.
Ugrabljena|Taken|2008|93|pt|0|0936501|Nekdanji agent išče hčerko po Parizu.
John Wick||2014|101|pt|0|2911666|Upokojenemu morilcu ubijejo psa. Velika napaka.
Dune: Peščeni planet|Dune|2021|155|fp|0||Plemiška družina prevzame najnevarnejši planet.
Casino Royale||2006|144|pt|0|0381061|Novi James Bond igra poker za milijone.
Kingsman: Tajna služba|Kingsman: The Secret Service|2014|129|pk|0|2802144|Ulični fant postane vohun v brezhibni obleki.
Igre lakote: Arena smrti|The Hunger Games|2012|142|pf|0|1392170|Katniss se namesto sestre bori za življenje pred kamerami.
Prekrokana noč|The Hangover|2009|100|k|0|1119646|Fantovščina v Las Vegasu, ženina pa nikjer.
Butec in butec|Dumb and Dumber|1994|107|k|0|0109686|Dva zelo neumna prijatelja vračata izgubljen kovček.
Vsemogočni Bruce|Bruce Almighty|2003|101|kf|0|0315327|Novinar za en teden dobi božje moči.
Trumanov šov|The Truman Show|1998|103|kf|0|0120382|Možakar ne ve, da je njegovo življenje TV-oddaja.
Maska|The Mask|1994|101|kf|0|0110475|Sramežljiv bančnik najde masko in izgubi zavore.
Forrest Gump||1994|142|k|0|0109830|Preprost človek po naključju doživi pol stoletja zgodovine.
Prijatelja|The Intouchables|2011|112|k|0|1675434|Bogataš na vozičku zaposli najmanj primernega negovalca.
Neskončen dan|Groundhog Day|1993|101|kf|0|0107048|Vremenar znova in znova doživlja isti dan.
Izganjalci duhov|Ghostbusters|1984|105|kf|0|0087332|Trije znanstveniki odprejo podjetje za lov na duhove.
Grand Budapest Hotel|The Grand Budapest Hotel|2014|99|k|0|2278388|Receptor in vajenec bežita zaradi ukradene slike.
Johnny English||2003|88|k|1|0274166|Najslabši britanski vohun je tudi edini, ki je ostal.
Mr. Bean na počitnicah|Mr. Bean's Holiday|2007|90|k|1|0453451|Mr. Bean gre na morje in s sabo vzame zmedo.
Šola rocka|School of Rock|2003|108|k|0|0332379|Propadli kitarist naredi iz razreda rock skupino.
Mamma Mia!||2008|108|k|0|0795421|Poroka na grškem otoku, trije možni očetje in ABBA.
Hudičevka v Pradi|The Devil Wears Prada|2006|109|k|0|0458352|Služba pri modni reviji z neusmiljeno šefico.
Ful gas|Rush Hour|1998|98|pk|0|0120812|Hongkonški inšpektor in losangeleški klepetulja lovita ugrabitelje.
Knives Out||2019|130|tk|0||Bogat pisatelj umre, vsa družina pa ima motiv.
Šesti čut|The Sixth Sense|1999|107|t|0|0167404|Deček vidi mrtve. Če ne poznaš konca, molči.
Sedem|Se7en|1995|127|t|0|0114369|Detektiva lovita morilca po sedmih smrtnih grehih.
Kaznilnica odrešitve|The Shawshank Redemption|1994|142|t|0|0111161|Nedolžen bankir v zaporu ne neha upati.
Šund|Pulp Fiction|1994|154|tk|0|0110912|Prepletene zgodbe losangeleških kriminalcev.
Boter|The Godfather|1972|175|t|0|0068646|Mafijska družina in sin, ki z njo ni hotel imeti nič.
Ujemi me, če me moreš|Catch Me If You Can|2002|141|tk|0|0264464|Mladi prevarant je pilot, zdravnik in odvetnik.
Oceanovih 11|Ocean's Eleven|2001|116|tk|0|0240772|Enajst mojstrov oropa tri igralnice hkrati.
Ko jagnjeta obmolknejo|The Silence of the Lambs|1991|119|t|0|0102926|Mlada agentka išče pomoč pri zaprtem morilcu.
Skrivnostna sled|The Prestige|2006|130|tf|0|0482571|Čarodeja se iz tekmecev spremenita v obsedenca.
Zlovešči otok|Shutter Island|2010|138|t|0|1130884|Z otoka za duševno bolne je izginila pacientka.
Ni je več|Gone Girl|2014|145|t|0|2267998|Žena izgine, vsi pa sumijo moža.
Parazit|Parasite|2019|132|tk|0||Revna družina se zvito vseli k bogati.
Joker||2019|122|t|0||Kako iz osamljenega klovna nastane zlobnež.
Žrelo|Jaws|1975|124|tp|0|0073195|Morski pes prežene kopalce z mirne obale.
Osumljenih pet|The Usual Suspects|1995|106|t|0|0114814|Pet kriminalcev, en rop in skrivnostni Keyser Söze.
Kekec||1951|92|sp|1||Pogumni pastirček se postavi po robu hudobnemu Bedancu.
Srečno, Kekec||1963||sp|1||Kekec in Rožle iščeta zdravilo za slepo Mojco pri Pehti.
Sreča na vrvici||1977||s|1||Matic, veliki pes in druščina iz bloka.
Poletje v školjki||1985||s|1||Poletje na obali, prva ljubezen in zelo pameten računalnik.
Gremo mi po svoje||2010||sk|1||Taborniki ob Soči proti zelo strogemu starešini.
Gremo mi po svoje 2||2013||sk|1||Nov tabor, nove norčije in stari starešina.
Petelinji zajtrk||2007||sk|0||Avtomehanik, njegov vajenec in usodna ljubezen v Prlekiji.
Kajmak in marmelada||2003|92|sk|0||Par, ki se ljubi, prepira in nikoli nima denarja.
Outsider||1997||s|0||Najstnik v Ljubljani osemdesetih odkrije punk.
Pr' Hostar||2016||sk|0||Zmeda v hotelu z najbolj čudnim osebjem pod Alpami.
`.trim().split('\n').map(l=>{const m=l.split('|');return[m[0],m[1],+m[2],+m[3],m[4],+m[5],m[6],m[7]]});
