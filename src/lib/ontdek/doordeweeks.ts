import type { Region } from "../ontdek";

// Goedkope gerechten voor doordeweeks. Zelf geschreven voor Kookboek. Formaat: zie parseOntdek in ../ontdek.ts.
// Kies ingrediënten die in ../budget/producten.ts staan, dan rekent de site de prijs en voedingswaarde uit.
export const DOORDEWEEKS: Record<Region, string> = {
  europa: `
=== hutspot | Hutspot met rookworst | Nederland | koken | vlees | 4 | 15 | 25
Aardappel, wortel en ui uit één pan, met plakken rookworst erop.
- 1 kg kruimige aardappels, geschild en in stukken
- 650 g wortels, in plakjes
- 3 uien, in ringen
- 1 rookworst
- 100 ml melk, warm
- 1 el mosterd
1. Doe de aardappels en de wortels in een grote pan. Zet ze net onder water met wat zout en leg de uien erop.
2. Breng het water aan de kook en kook alles met het deksel op de pan 20 minuten.
3. Leg de rookworst ondertussen 15 minuten in heet water. Laat het water niet koken, anders knapt het vel.
4. Vang een kopje kookvocht op en giet de rest af.
5. Stamp de groente met de melk en de mosterd tot een smeuïge stamppot. Is hij te droog? Doe er wat kookvocht bij.
6. Proef met peper en zout. Snijd de rookworst in plakken en leg die erop.

=== andijviestamppot | Andijviestamppot met spekjes | Nederland | koken | vlees | 4 | 15 | 20
Rauwe andijvie door warme puree. Knapperig, en in een half uur klaar.
- 1 kg kruimige aardappels, geschild en in stukken
- 400 g andijvie, fijngesneden
- 250 g spekjes
- 150 ml melk, warm
- 1 el mosterd
- 1 snufje nootmuskaat
1. Kook de aardappels in water met zout in 20 minuten gaar.
2. Bak de spekjes in een droge koekenpan in 8 minuten knapperig.
3. Giet de aardappels af en stamp ze fijn met de melk, de mosterd en de nootmuskaat.
4. Schep de rauwe andijvie er in delen door. Door de warmte slinkt hij vanzelf.
5. Roer de spekjes met het bakvet erdoor en proef met peper en zout.

=== zuurkoolschotel | Zuurkoolschotel met gehakt | Nederland | koken | vlees | 4 | 20 | 50
Zuurkool, gehakt en appel onder een korst van puree. Je kunt hem een dag eerder maken.
- 1 kg kruimige aardappels, geschild en in stukken
- 500 g zuurkool, uitgelekt
- 250 g half-om-half gehakt
- 1 ui, gesnipperd
- 1 appel, in blokjes
- 100 ml melk, warm
- 1 tl kerriepoeder
- 2 el paneermeel
- 2 el olijfolie
1. Kook de aardappels in water met zout in 20 minuten gaar.
2. Verwarm de oven voor op 200 °C.
3. Fruit de ui 3 minuten in de helft van de olijfolie. Doe het gehakt en het kerriepoeder erbij en bak het in 7 minuten rul en gaar.
4. Roer de zuurkool en de appel erdoor en bak ze 3 minuten mee. Schep alles in een ovenschaal.
5. Giet de aardappels af, stamp ze met de melk tot puree en proef met peper en zout. Verdeel de puree over de zuurkool.
6. Strooi het paneermeel erover en sprenkel de rest van de olijfolie erop. Bak de schotel 25 minuten in de oven, tot de bovenkant goudbruin is.

=== hete-bliksem | Hete bliksem met spekjes | Nederland | koken | vlees | 4 | 15 | 25
Stamppot van aardappel en appel. Zoet en zout tegelijk, en hij blijft lang heet.
- 1 kg kruimige aardappels, geschild en in stukken
- 600 g appels, geschild en in stukken
- 2 uien, in ringen
- 250 g spekjes
- 50 ml melk, warm
- 1 el mosterd
1. Kook de aardappels 10 minuten in water met zout.
2. Leg de appels erbij en kook alles nog 10 minuten, tot het gaar is.
3. Bak de spekjes ondertussen 5 minuten in een droge koekenpan. Doe de uien erbij en bak ze 8 minuten mee tot ze goudbruin zijn.
4. Giet de aardappels en de appels af. Stamp ze grof met de melk en de mosterd.
5. Proef met peper en zout en schep de spekjes met ui erover.

=== macaroni-gehakt | Macaroni met gehakt en groente | Nederland | koken | vlees | 4 | 10 | 20
Zoals vroeger thuis. In een half uur op tafel, en kinderen eten het graag.
- 400 g macaroni
- 250 g half-om-half gehakt
- 1 ui, gesnipperd
- 1 rode paprika, in blokjes
- 1 courgette, in blokjes
- 500 g gezeefde tomaten
- 1 tl Italiaanse kruiden
- 75 g geraspte kaas
- 1 el olijfolie
1. Kook de macaroni in ruim water met zout volgens de verpakking.
2. Fruit de ui 3 minuten in de olijfolie. Bak het gehakt erbij in 6 minuten rul en bruin.
3. Doe de paprika en de courgette erbij en bak ze 5 minuten mee.
4. Roer de gezeefde tomaten en de Italiaanse kruiden erdoor. Laat de saus 8 minuten zachtjes koken en proef met peper en zout.
5. Giet de macaroni af en schep hem door de saus. Strooi de kaas erover.

=== bruinebonensoep | Bruinebonensoep | Nederland | koken | vlees | 4 | 15 | 35
Dikke soep waar je echt vol van zit. De volgende dag is hij nog lekkerder.
- 3 blikken bruine bonen (1200 g)
- 125 g spekjes
- 1 ui, gesnipperd
- 1 prei, in ringen
- 2 wortels, in blokjes
- 250 g aardappels, in blokjes
- 1 liter runderbouillon
- 2 el tomatenpuree
- 1 tl paprikapoeder
- 1 laurierblad
1. Bak de spekjes in een soeppan 5 minuten uit. Fruit de ui 3 minuten mee.
2. Doe de prei, de wortels, de tomatenpuree en het paprikapoeder erbij en bak alles 3 minuten.
3. Giet de bruine bonen af. Doe tweederde van de bonen met de aardappels, het laurierblad en de bouillon in de pan. Laat de soep 20 minuten zachtjes koken.
4. Haal het laurierblad eruit. Druk een deel van de aardappels en de bonen fijn tegen de rand van de pan, zo wordt de soep dik.
5. Doe de rest van de bonen erbij en warm ze 5 minuten mee. Proef met peper en zout.

=== gehaktballen | Gehaktballen in jus | Nederland | koken | vlees | 4 | 20 | 40
Met gekookte aardappels en sperziebonen. Maak meteen het dubbele, want ze zijn ook koud lekker.
- 500 g half-om-half gehakt
- 1 ei
- 4 el paneermeel
- 1 el mosterd
- 1 ui, fijngesnipperd
- 50 g boter
- 300 ml runderbouillon
- 1 kg aardappels, geschild
- 500 g sperziebonen, zonder puntjes
1. Meng het gehakt met het ei, het paneermeel, de mosterd, de helft van de ui en wat peper en zout. Draai er 4 grote ballen van.
2. Smelt de boter in een braadpan en bak de ballen in 8 minuten rondom bruin.
3. Doe de rest van de ui erbij en bak die 2 minuten mee. Schenk de bouillon erbij, leg het deksel schuin op de pan en laat de ballen 25 minuten zachtjes stoven. Draai ze halverwege om.
4. Kook ondertussen de aardappels in water met zout in 20 minuten gaar en de sperziebonen in 8 minuten.
5. Snijd een bal door om te kijken of hij vanbinnen niet meer roze is. Schep de jus over de aardappels.

=== spekpannenkoeken | Spekpannenkoeken met stroop | Nederland | koken | vlees | 4 | 10 | 30
Acht grote pannenkoeken van spullen die je vaak al in huis hebt. Zonder spek? Leg er plakjes appel in.
- 300 g bloem
- 600 ml melk
- 3 eieren
- 1 snufje zout
- 250 g spekjes
- 2 el zonnebloemolie
- 4 el stroop
1. Doe de bloem en het zout in een kom. Klop eerst de helft van de melk erdoor tot een glad beslag, en dan de eieren en de rest van de melk.
2. Laat het beslag 10 minuten staan.
3. Bak in een koekenpan een handje spekjes 2 minuten in een beetje olie.
4. Schenk er een soeplepel beslag over en draai de pan rond. Bak de pannenkoek 2 minuten, tot de bovenkant droog is. Keer hem om en bak de andere kant 1 minuut.
5. Bak zo alle pannenkoeken. Houd ze warm onder een deksel en geef de stroop erbij.

=== witlof-ham-kaas | Witlof met ham en kaas uit de oven | Nederland | koken | vlees | 4 | 20 | 45
Witlof in een jasje van ham, onder een romige kaassaus. Door het koken is hij niet meer zo bitter.
- 1 kg witlof
- 150 g achterham, in plakken
- 100 g geraspte kaas
- 40 g boter
- 40 g bloem
- 500 ml melk
- 1 kg aardappels, geschild
- 1 snufje nootmuskaat
1. Verwarm de oven voor op 200 °C.
2. Snijd de onderkant van de witlof en haal het harde stukje eruit. Kook de stronkjes 8 minuten in water met zout en laat ze goed uitlekken.
3. Smelt de boter in een steelpan, roer de bloem erdoor en bak die 1 minuut. Klop beetje bij beetje de melk erdoor tot een gladde saus. Roer de helft van de kaas en de nootmuskaat erdoor.
4. Rol elke stronk witlof in ham en leg ze naast elkaar in een ovenschaal. Schenk de saus erover en strooi de rest van de kaas erop.
5. Bak de witlof 25 minuten in de oven, tot de kaas goudbruin is.
6. Kook ondertussen de aardappels in water met zout in 20 minuten gaar.

=== spruitjes-krieltjes | Spruitjes met krieltjes en spekjes | Nederland | koken | vlees | 4 | 10 | 25
Gebakken spruitjes zijn knapperig en een beetje zoet. Alles gaat in één grote pan.
- 500 g spruitjes, gehalveerd
- 700 g krieltjes, gehalveerd
- 250 g spekjes
- 1 ui, in ringen
- 1 el mosterd
- 1 el honing
- 2 el olijfolie
1. Kook de krieltjes 8 minuten in water met zout. Doe de spruitjes erbij en kook ze 4 minuten mee. Giet alles af en laat het goed uitlekken.
2. Bak de spekjes 5 minuten in een grote koekenpan en schep ze eruit.
3. Doe de olijfolie bij het bakvet. Bak de krieltjes en de spruitjes op hoog vuur 8 minuten, tot ze bruine randjes krijgen.
4. Bak de ui de laatste 4 minuten mee.
5. Roer de mosterd, de honing en de spekjes erdoor. Proef met peper en zout.

=== groentesoep-balletjes | Groentesoep met balletjes | Nederland | koken | vlees | 4 | 15 | 20
Heldere soep met groente, vermicelli en zelfgedraaide balletjes. Met brood erbij is het een hele maaltijd.
- 250 g half-om-half gehakt
- 2 el paneermeel
- 400 g soepgroente
- 1.5 liter runderbouillon
- 75 g vermicelli
- 1 laurierblad
- 8 sneetjes wit brood
1. Meng het gehakt met het paneermeel en wat peper en zout. Draai er kleine balletjes van.
2. Breng de bouillon met het laurierblad aan de kook.
3. Laat de balletjes in de bouillon zakken en kook ze 6 minuten zachtjes.
4. Doe de soepgroente en de vermicelli erbij en kook de soep nog 5 minuten.
5. Haal het laurierblad eruit, proef met peper en zout en geef het brood erbij.

=== preischotel | Preischotel met gehakt en puree | Nederland | koken | vlees | 4 | 20 | 45
Zachte prei met kerrie en gehakt, met een korst van puree en kaas.
- 1 kg kruimige aardappels, geschild en in stukken
- 4 preien, in ringen
- 250 g half-om-half gehakt
- 100 ml melk, warm
- 75 g geraspte kaas
- 2 tl kerriepoeder
- 1 el olijfolie
1. Kook de aardappels in water met zout in 20 minuten gaar.
2. Verwarm de oven voor op 200 °C.
3. Bak het gehakt met het kerriepoeder in de olijfolie in 6 minuten rul en bruin. Doe de prei erbij en bak die 6 minuten mee tot hij zacht is.
4. Schep het gehakt met de prei in een ovenschaal en proef met peper en zout.
5. Giet de aardappels af, stamp ze met de melk tot puree en verdeel die over de prei. Strooi de kaas erover.
6. Bak de schotel 20 minuten in de oven, tot de kaas goudbruin is.

=== kip-appelmoes | Kip met appelmoes en gebakken aardappels | Nederland | koken | vlees | 4 | 15 | 45
Het lievelingseten van veel kinderen. De oven doet het meeste werk.
- 1 kg kippendijen of drumsticks, met bot
- 1 kg aardappels, geschild en in blokjes
- 1 krop ijsbergsla, in reepjes
- 1 pot appelmoes
- 2 tl paprikapoeder
- 1 tl knoflookpoeder
- 4 el olijfolie
- 1 el azijn
1. Verwarm de oven voor op 200 °C.
2. Meng 1 eetlepel olijfolie met het paprikapoeder, het knoflookpoeder en wat zout. Smeer de kip ermee in en leg hem op een bakplaat.
3. Schep de aardappels om met 2 eetlepels olijfolie en wat zout en leg ze naast de kip.
4. Bak alles 45 minuten in de oven. Schep de aardappels na 25 minuten om. De kip is gaar als het vocht bij het bot helder is.
5. Meng de sla met de azijn en de rest van de olijfolie. Eet de kip met de sla en de appelmoes.

=== boerenomelet | Boerenomelet | Nederland | koken | vega | 4 | 10 | 25
Eén grote omelet met aardappel en groente. Goed voor restjes uit de koelkast.
- 8 eieren
- 500 g aardappels, in kleine blokjes
- 1 rode paprika, in blokjes
- 1 ui, in ringen
- 250 g champignons, in plakjes
- 75 g geraspte kaas
- 3 el olijfolie
1. Bak de aardappels in een grote koekenpan in de olijfolie 12 minuten op middelhoog vuur. Schep ze af en toe om.
2. Doe de ui, de paprika en de champignons erbij en bak ze 6 minuten mee.
3. Klop de eieren los met wat peper en zout. Schenk ze over de groente en strooi de kaas erover.
4. Zet het vuur laag, leg een deksel op de pan en laat de omelet 7 minuten stollen.

=== visstickwraps | Wraps met vissticks | Nederland | koken | vis | 4 | 15 | 15
Knapperige vissticks met frisse sla en yoghurtsaus. Iedereen vult zijn eigen wrap.
- 450 g vissticks
- 6 tortillawraps
- 0.5 krop ijsbergsla, in reepjes
- 1 komkommer, in reepjes
- 1 blik maïs
- 150 g yoghurt
- 2 el mayonaise
- 1 tl kerriepoeder
1. Bak de vissticks krokant in de oven of in de pan, volgens de verpakking.
2. Roer de yoghurt met de mayonaise, het kerriepoeder en wat peper en zout tot een saus.
3. Giet de maïs af. Warm de wraps 20 seconden per stuk in een droge koekenpan.
4. Leg op elke wrap sla, komkommer, maïs en vissticks. Schep er saus over en rol hem op.

=== wrappizza | Pizza op een wrap | Nederland | koken | vega | 4 | 10 | 10
Geen deeg, geen wachttijd. Binnen twintig minuten een krokante pizza voor iedereen.
- 6 tortillawraps
- 200 g gezeefde tomaten
- 150 g geraspte kaas
- 1 rode paprika, in reepjes
- 125 g champignons, in plakjes
- 1 ui, in dunne ringen
- 1 tl oregano
1. Verwarm de oven voor op 220 °C.
2. Roer de oregano en wat zout door de gezeefde tomaten. Leg de wraps op twee bakplaten en smeer ze dun in met de saus.
3. Verdeel de paprika, de champignons en de ui erover en strooi de kaas erop.
4. Bak de pizza's 9 minuten in de oven, tot de randen bruin en krokant zijn.

=== aglio-olio | Spaghetti aglio e olio | Italië | koken | vegan | 4 | 5 | 15
Knoflook, olie en een beetje pit. Meer heb je niet nodig voor een echt bord pasta.
- 400 g spaghetti
- 6 teentjes knoflook, in dunne plakjes
- 6 el olijfolie
- 1 tl chilivlokken
- 1 bosje peterselie, fijngehakt
1. Kook de spaghetti in ruim water met zout volgens de verpakking. Bewaar een kop kookwater.
2. Verwarm de olijfolie op laag vuur en bak de knoflook 4 minuten, tot hij lichtgoud is. Bruine knoflook wordt bitter.
3. Roer de chilivlokken erdoor en schenk er een halve kop kookwater bij.
4. Schep de spaghetti door de olie tot alles glanst. Is het te droog? Doe er wat kookwater bij.
5. Roer de peterselie erdoor en proef met zout.

=== bolognese | Spaghetti bolognese | Italië | koken | vlees | 4 | 15 | 45
De bekendste pastasaus, met veel groente. Hoe langer hij pruttelt, hoe lekkerder.
- 400 g spaghetti
- 500 g half-om-half gehakt
- 1 ui, gesnipperd
- 2 wortels, in kleine blokjes
- 2 stengels bleekselderij, in kleine blokjes
- 2 teentjes knoflook, fijngehakt
- 2 blikken tomatenblokjes (800 g)
- 2 el tomatenpuree
- 1 tl oregano
- 2 el olijfolie
1. Fruit de ui, de wortels en de bleekselderij 6 minuten in de olijfolie. Bak de knoflook 1 minuut mee.
2. Doe het gehakt erbij en bak het in 6 minuten rul en bruin.
3. Roer de tomatenpuree erdoor en bak die 1 minuut. Doe de tomatenblokjes en de oregano erbij.
4. Laat de saus 30 minuten zachtjes koken met het deksel schuin op de pan. Proef met peper en zout.
5. Kook ondertussen de spaghetti in ruim water met zout volgens de verpakking. Schep de saus erover.

=== arrabbiata | Penne all'arrabbiata | Italië | koken | vegan | 4 | 5 | 25
Pittige tomatensaus met knoflook. Zes ingrediënten en één pan voor de saus.
- 400 g penne
- 2 blikken tomatenblokjes (800 g)
- 4 teentjes knoflook, fijngehakt
- 2 tl chilivlokken
- 1 bosje peterselie, fijngehakt
- 4 el olijfolie
1. Bak de knoflook met de chilivlokken 2 minuten in de olijfolie op laag vuur.
2. Doe de tomatenblokjes erbij met wat zout. Laat de saus 20 minuten zachtjes koken tot hij dik is.
3. Kook ondertussen de penne in ruim water met zout volgens de verpakking.
4. Schep de penne met een scheutje kookwater door de saus en strooi de peterselie erover.

=== pasta-tonijn | Pasta met tonijn en tomaat | Italië | koken | vis | 4 | 5 | 20
Bijna alles komt uit een blik. Handig voor de dag voordat je boodschappen doet.
- 400 g penne
- 2 blikjes tonijn, uitgelekt
- 1 ui, gesnipperd
- 2 teentjes knoflook, fijngehakt
- 2 blikken tomatenblokjes (800 g)
- 1 tl oregano
- 1 snufje chilivlokken
- 2 el olijfolie
1. Kook de penne in ruim water met zout volgens de verpakking.
2. Fruit de ui 4 minuten in de olijfolie. Bak de knoflook en de chilivlokken 1 minuut mee.
3. Doe de tomatenblokjes en de oregano erbij en laat de saus 12 minuten zachtjes koken.
4. Roer de tonijn erdoor en warm hem 2 minuten mee. Proef met peper en zout.
5. Giet de penne af en schep hem door de saus.

=== pasta-spinazie | Pasta met spinazie en roomkaas | Italië | koken | vega | 4 | 5 | 15
Romig zonder pakje. De roomkaas smelt vanzelf tot een saus.
- 400 g penne
- 450 g spinazie
- 150 g roomkaas met kruiden
- 1 ui, gesnipperd
- 2 teentjes knoflook, fijngehakt
- 2 el olijfolie
1. Kook de penne in ruim water met zout volgens de verpakking. Bewaar een kop kookwater.
2. Fruit de ui 4 minuten in de olijfolie. Bak de knoflook 1 minuut mee.
3. Doe de spinazie erbij en laat hem in 4 minuten slinken.
4. Roer de roomkaas met een halve kop kookwater erdoor tot een gladde saus.
5. Schep de penne door de saus en proef met peper en zout.

=== pasta-pesto-broccoli | Penne met pesto en broccoli | Italië | koken | vega | 4 | 5 | 15
De broccoli kookt mee met de pasta. Eén pan, een kwartier werk.
- 400 g penne
- 1 broccoli, in kleine roosjes
- 1 potje groene pesto
- 250 g tomaten, in stukjes
1. Kook de penne in ruim water met zout volgens de verpakking.
2. Doe de broccoli de laatste 5 minuten bij de penne in de pan.
3. Bewaar een half kopje kookwater en giet de rest af.
4. Roer de pesto en een scheutje kookwater door de penne. Schep de tomaten erdoor en proef met peper.

=== minestrone | Minestrone | Italië | koken | vegan | 4 | 15 | 30
Italiaanse groentesoep met bonen en pasta. Gebruik gerust de groente die je nog hebt.
- 1 ui, gesnipperd
- 2 wortels, in blokjes
- 2 stengels bleekselderij, in blokjes
- 1 courgette, in blokjes
- 2 teentjes knoflook, fijngehakt
- 1 blik witte bonen (400 g)
- 1 blik tomatenblokjes (400 g)
- 1.2 liter groentebouillon
- 150 g macaroni
- 1 tl Italiaanse kruiden
- 2 el olijfolie
1. Fruit de ui, de wortels en de bleekselderij 6 minuten in de olijfolie. Bak de knoflook 1 minuut mee.
2. Doe de tomatenblokjes, de bouillon en de Italiaanse kruiden erbij en kook de soep 10 minuten.
3. Spoel de witte bonen af. Doe ze met de courgette en de macaroni in de pan en kook de soep nog 10 minuten, tot de macaroni gaar is.
4. Proef met peper en zout. Wordt de soep te dik? Doe er wat water bij.

=== prei-aardappelsoep | Prei-aardappelsoep | Frankrijk | koken | vega | 4 | 10 | 25
Romige soep van drie goedkope dingen: prei, aardappel en ui. Lekker met brood.
- 3 preien, in ringen
- 600 g aardappels, geschild en in blokjes
- 1 ui, gesnipperd
- 1 liter groentebouillon
- 100 ml kookroom
- 2 el olijfolie
- 8 sneetjes wit brood
1. Fruit de ui en de prei 6 minuten in de olijfolie op laag vuur. Ze mogen niet bruin worden.
2. Doe de aardappels en de bouillon erbij en kook de soep 18 minuten, tot de aardappels zacht zijn.
3. Pureer de soep glad met een staafmixer.
4. Roer de kookroom erdoor en proef met peper en zout. Geef het brood erbij.

=== linzenbolognese | Spaghetti met linzensaus | Italië | koken | vegan | 4 | 10 | 30
Net zo vullend als bolognese met gehakt, maar goedkoper. Rode linzen hoef je niet te weken.
- 400 g spaghetti
- 200 g rode linzen
- 1 ui, gesnipperd
- 2 wortels, in kleine blokjes
- 2 teentjes knoflook, fijngehakt
- 2 blikken tomatenblokjes (800 g)
- 2 el tomatenpuree
- 400 ml groentebouillon
- 1 tl oregano
- 2 el olijfolie
1. Fruit de ui en de wortels 6 minuten in de olijfolie. Bak de knoflook en de tomatenpuree 1 minuut mee.
2. Spoel de linzen af. Doe ze met de tomatenblokjes, de bouillon en de oregano in de pan.
3. Laat de saus 20 minuten zachtjes koken en roer af en toe, tot de linzen zacht zijn. Proef met peper en zout.
4. Kook ondertussen de spaghetti in ruim water met zout volgens de verpakking. Schep de saus erover.
`,
  azie: `
=== bami-goreng | Bami goreng met ei | Indonesië | koken | vega | 4 | 10 | 20
Gebakken mie met groente en een gebakken ei. Sneller dan afhalen, en veel goedkoper.
- 300 g mie
- 450 g bamigroente
- 4 eieren
- 1 ui, gesnipperd
- 3 teentjes knoflook, fijngehakt
- 5 el ketjap manis
- 1 tl sambal
- 1 tl ketoembar
- 1 tl gemberpoeder
- 3 el zonnebloemolie
1. Kook de mie volgens de verpakking, giet hem af en spoel hem koud.
2. Bak de ui 3 minuten in 2 eetlepels olie in een wok. Bak de knoflook, de ketoembar en het gemberpoeder 1 minuut mee.
3. Doe de bamigroente erbij en bak die op hoog vuur 5 minuten.
4. Schep de mie, de ketjap manis en de sambal erdoor en bak alles 4 minuten, tot de mie hier en daar bruin is.
5. Bak de eieren in de rest van de olie in een andere pan. Leg op elk bord bami een ei.

=== aloo-gobi | Aloo gobi | India | koken | vegan | 4 | 10 | 35
Curry van aardappel en bloemkool. Droog gebakken, vol kruiden en zonder vlees.
- 1 bloemkool, in kleine roosjes
- 500 g aardappels, in blokjes
- 1 ui, gesnipperd
- 2 teentjes knoflook, fijngehakt
- 1 blik tomatenblokjes (400 g)
- 300 g rijst
- 1 tl komijn
- 1 tl kurkuma
- 1 tl gemberpoeder
- 2 tl garam masala
- 4 el zonnebloemolie
1. Bak de aardappels in een grote pan met deksel 6 minuten in de olie. Doe de bloemkool erbij en bak die 5 minuten mee.
2. Schuif de groente opzij en fruit de ui en de knoflook 3 minuten. Bak de komijn, de kurkuma en het gemberpoeder 1 minuut mee.
3. Doe de tomatenblokjes met een half blik water erbij. Leg het deksel op de pan en stoof alles 18 minuten zachtjes, tot de aardappels gaar zijn.
4. Kook ondertussen de rijst volgens de verpakking.
5. Roer de garam masala door de curry en proef met zout.

=== kip-ketjap | Kip in ketjap | Indonesië | koken | vlees | 4 | 10 | 45
Kip die zachtjes stooft in zoete ketjap. Je hoeft er bijna niet naar om te kijken.
- 1 kg kippendijen of drumsticks, met bot
- 2 uien, in ringen
- 3 teentjes knoflook, fijngehakt
- 8 el ketjap manis
- 1 tl sambal
- 1 tl gemberpoeder
- 300 g rijst
- 1 komkommer, in plakjes
- 2 el azijn
- 1 tl suiker
- 2 el zonnebloemolie
1. Bak de kip in een braadpan in de olie in 8 minuten rondom bruin en schep hem eruit.
2. Bak de uien 5 minuten in dezelfde pan. Bak de knoflook en het gemberpoeder 1 minuut mee.
3. Doe de ketjap manis, de sambal en 200 ml water erbij. Leg de kip terug en stoof hem 30 minuten zachtjes met het deksel op de pan. Draai hem halverwege om.
4. Meng de komkommer met de azijn, de suiker en een snufje zout.
5. Kook de rijst volgens de verpakking. Eet de kip met de rijst en de komkommer.

=== pindanoedels | Noedels met pindasaus | China | koken | vega | 4 | 15 | 10
De saus hoef je niet te koken: gewoon roeren. Warm en koud lekker.
- 300 g mie
- 120 g pindakaas
- 5 el sojasaus
- 2 el azijn
- 1 el honing
- 1 tl sambal
- 1 teentje knoflook, geperst
- 1 komkommer, in reepjes
- 2 wortels, geraspt
- 1 bosje lente-ui, in ringetjes
1. Kook de mie volgens de verpakking. Bewaar een kop kookwater, giet de mie af en spoel hem koud.
2. Roer de pindakaas met de sojasaus, de azijn, de honing, de sambal en de knoflook glad. Doe er kookwater bij tot het een dunne saus is.
3. Schep de saus door de mie.
4. Verdeel de komkommer, de wortels en de lente-ui erover.

=== tofu-broccoli | Tofu met broccoli | China | koken | vegan | 4 | 15 | 20
Krokante tofu in een zoute knoflooksaus. Dep de tofu goed droog, dan bakt hij mooi bruin.
- 325 g tofu, in blokjes
- 1 broccoli, in roosjes
- 300 g rijst
- 3 teentjes knoflook, fijngehakt
- 1 tl gemberpoeder
- 6 el sojasaus
- 1 el suiker
- 2 el maizena
- 4 el zonnebloemolie
1. Kook de rijst volgens de verpakking.
2. Dep de tofu goed droog en schep hem om met de helft van de maizena. Bak hem in 3 eetlepels olie in 10 minuten rondom krokant. Schep hem uit de pan.
3. Bak de broccoli in de rest van de olie 3 minuten. Schenk er een scheutje water bij en stoom hem 3 minuten met het deksel op de pan.
4. Roer de sojasaus, de suiker, de rest van de maizena en 150 ml water door elkaar.
5. Bak de knoflook en het gemberpoeder 1 minuut mee. Schenk de saus erbij en laat hem 1 minuut koken tot hij dik is. Schep de tofu erdoor.

=== kool-gehakt | Roergebakken spitskool met gehakt | China | koken | vlees | 4 | 10 | 20
Kool uit de wok is zoet en knapperig. Eén kool is genoeg voor vier borden.
- 1 spitskool, in reepjes
- 250 g half-om-half gehakt
- 300 g rijst
- 2 wortels, in dunne reepjes
- 3 teentjes knoflook, fijngehakt
- 1 tl gemberpoeder
- 6 el sojasaus
- 1 tl sambal
- 1 el zonnebloemolie
1. Kook de rijst volgens de verpakking.
2. Bak het gehakt in de olie op hoog vuur in 7 minuten rul en bruin. Bak de knoflook en het gemberpoeder 1 minuut mee.
3. Doe de spitskool en de wortels erbij en roerbak ze 6 minuten. De kool mag nog een beetje knapperig zijn.
4. Roer de sojasaus en de sambal erdoor en bak alles nog 1 minuut. Schep het over de rijst.

=== keema | Keema met doperwten | India | koken | vlees | 4 | 10 | 25
Kruidig gehakt met doperwten en rijst. Een Indiase klassieker uit één pan.
- 250 g rundergehakt
- 300 g doperwten, uit de vriezer
- 1 ui, gesnipperd
- 3 teentjes knoflook, fijngehakt
- 1 blik tomatenblokjes (400 g)
- 300 g rijst
- 2 tl garam masala
- 1 tl komijn
- 1 tl kurkuma
- 1 tl gemberpoeder
- 0.5 tl chilipoeder
- 2 el zonnebloemolie
1. Kook de rijst volgens de verpakking.
2. Fruit de ui 5 minuten in de olie. Bak de knoflook en alle kruiden 1 minuut mee.
3. Doe het gehakt erbij en bak het in 6 minuten rul en bruin.
4. Doe de tomatenblokjes erbij en laat alles 10 minuten zachtjes koken.
5. Roer de doperwten erdoor en warm ze 4 minuten mee. Proef met zout en schep het over de rijst.

=== eiercurry | Eiercurry | India | koken | vega | 4 | 10 | 30
Gekookte eieren in een warme tomatensaus. Goedkoper dan kip en net zo vullend.
- 8 eieren
- 2 uien, gesnipperd
- 3 teentjes knoflook, fijngehakt
- 1 blik tomatenblokjes (400 g)
- 150 g yoghurt
- 300 g rijst
- 2 tl garam masala
- 1 tl komijn
- 1 tl kurkuma
- 1 tl gemberpoeder
- 0.5 tl chilipoeder
- 3 el zonnebloemolie
1. Kook de eieren in 8 minuten hard, laat ze schrikken en pel ze. Kook ook de rijst volgens de verpakking.
2. Bak de uien in de olie in 10 minuten goudbruin. Bak de knoflook en alle kruiden 1 minuut mee.
3. Doe de tomatenblokjes met een half blik water erbij en laat de saus 12 minuten zachtjes koken.
4. Zet het vuur laag en roer de yoghurt er lepel voor lepel door. De saus mag niet meer koken, anders gaat hij schiften.
5. Halveer de eieren en warm ze 3 minuten in de saus. Proef met zout en eet de curry met de rijst.
`,
  "midden-oosten": `
=== kuru-fasulye | Kuru fasulye | Turkije | koken | vegan | 4 | 10 | 30
Witte bonen in tomatensaus met rijst. In Turkije eten ze dit bijna elke week.
- 2 blikken witte bonen (800 g)
- 1 ui, gesnipperd
- 1 groene paprika, in blokjes
- 4 el tomatenpuree
- 1 tl paprikapoeder
- 1 tl chilivlokken
- 400 ml groentebouillon
- 300 g rijst
- 4 el olijfolie
1. Fruit de ui en de paprika 6 minuten in de olijfolie.
2. Bak de tomatenpuree, het paprikapoeder en de chilivlokken 2 minuten mee.
3. Spoel de witte bonen af en doe ze met de bouillon in de pan. Laat alles 20 minuten zachtjes koken, tot de saus dik is.
4. Kook ondertussen de rijst volgens de verpakking.
5. Proef de bonen met zout en schep ze naast de rijst.

=== bulgurpilav | Bulgurpilav met kikkererwten | Turkije | koken | vegan | 4 | 10 | 20
Alles in één pan en na een half uur klaar. Bulgur is net zo makkelijk als rijst.
- 300 g bulgur
- 1 blik kikkererwten (400 g)
- 1 ui, gesnipperd
- 1 rode paprika, in blokjes
- 2 el tomatenpuree
- 600 ml groentebouillon
- 1 tl komijn
- 1 tl paprikapoeder
- 1 komkommer, in blokjes
- 1 bosje peterselie, fijngehakt
- 3 el olijfolie
1. Fruit de ui en de paprika 6 minuten in de olijfolie.
2. Bak de tomatenpuree, de komijn en het paprikapoeder 1 minuut mee. Roer de bulgur erdoor.
3. Spoel de kikkererwten af en doe ze met de bouillon in de pan. Breng alles aan de kook, leg het deksel op de pan en kook de bulgur 12 minuten op laag vuur.
4. Zet het vuur uit en laat de pilav 5 minuten staan. Roer hem los met een vork.
5. Schep de komkommer en de peterselie erdoor en proef met zout.

=== yoghurtpasta | Pasta met yoghurt en gehakt | Turkije | koken | vlees | 4 | 5 | 20
Smaakt naar mantı, de kleine Turkse ravioli, maar dan zonder al het vouwwerk.
- 400 g penne
- 250 g rundergehakt
- 400 g yoghurt
- 2 teentjes knoflook, geperst
- 1 ui, fijngesnipperd
- 2 el tomatenpuree
- 2 tl paprikapoeder
- 1 tl chilivlokken
- 1 tl gedroogde munt
- 4 el olijfolie
1. Roer de knoflook en wat zout door de yoghurt. Laat hem op kamertemperatuur komen.
2. Kook de penne in ruim water met zout volgens de verpakking.
3. Fruit de ui 3 minuten in 1 eetlepel olijfolie. Bak het gehakt en de tomatenpuree erbij in 8 minuten rul en bruin. Proef met peper en zout.
4. Verwarm de rest van de olijfolie 1 minuut met het paprikapoeder en de chilivlokken op laag vuur.
5. Schep de penne op de borden. Doe de yoghurt erover, dan het gehakt en de rode olie, en strooi de munt erop.

=== couscous-kip | Couscous met kip en groente | Marokko | koken | vlees | 4 | 15 | 45
Kip en groente uit één pan, met couscous die in vijf minuten klaar is.
- 1 kg kippendijen of drumsticks, met bot
- 300 g couscous
- 1 blik kikkererwten (400 g)
- 3 wortels, in grote stukken
- 1 courgette, in grote stukken
- 1 ui, in ringen
- 800 ml kippenbouillon
- 1 el ras el hanout
- 1 tl kurkuma
- 3 el olijfolie
1. Bak de kip in een grote pan in de olijfolie in 8 minuten rondom bruin. Bak de ui, de ras el hanout en de kurkuma 3 minuten mee.
2. Doe de wortels en de bouillon erbij en stoof alles 20 minuten zachtjes met het deksel op de pan.
3. Doe de courgette en de afgespoelde kikkererwten erbij en stoof alles nog 12 minuten.
4. Doe de couscous in een kom. Schenk er 400 ml hete bouillon uit de pan over, dek de kom af en wacht 5 minuten. Roer de couscous los met een vork.
5. Schep de kip en de groente op de couscous en geef de rest van de bouillon erbij.
`,
  amerika: `
=== burrito-bonen | Burrito's met bonen en rijst | Mexico | koken | vega | 4 | 15 | 20
Dikke wraps met bonen, rijst en kaas. Over? Rol ze in folie en neem ze de volgende dag mee.
- 6 tortillawraps
- 2 blikken kidneybonen (800 g)
- 150 g rijst
- 1 blik maïs
- 1 rode paprika, in blokjes
- 1 ui, gesnipperd
- 200 g gezeefde tomaten
- 100 g geraspte kaas
- 2 tl komijn
- 1 tl chilipoeder
- 2 el olijfolie
1. Kook de rijst volgens de verpakking.
2. Fruit de ui en de paprika 5 minuten in de olijfolie. Bak de komijn en het chilipoeder 1 minuut mee.
3. Spoel de kidneybonen af en doe ze met de maïs en de gezeefde tomaten in de pan. Kook alles 8 minuten en druk een deel van de bonen plat. Proef met zout.
4. Warm de wraps 20 seconden per stuk in een droge koekenpan.
5. Verdeel de rijst, de bonen en de kaas over de wraps. Vouw de zijkanten naar binnen en rol ze strak op.

=== quesadillas | Quesadilla's met maïs en bonen | Mexico | koken | vega | 4 | 10 | 15
Dubbelgevouwen wraps met gesmolten kaas. Snel klaar en makkelijk uit de hand te eten.
- 6 tortillawraps
- 1 blik kidneybonen (400 g)
- 1 blik maïs
- 150 g geraspte kaas
- 1 bosje lente-ui, in ringetjes
- 1 tl paprikapoeder
- 1 tl komijn
- 125 g zure room
1. Spoel de kidneybonen af en prak ze grof met het paprikapoeder, de komijn en wat zout.
2. Roer de afgegoten maïs, de lente-ui en de kaas erdoor.
3. Verdeel het mengsel over de helft van elke wrap en vouw ze dubbel.
4. Bak de quesadilla's in een droge koekenpan 2 minuten per kant, tot ze bruin zijn en de kaas is gesmolten.
5. Snijd ze in punten en geef de zure room erbij.

=== sloppy-joes | Sloppy joes | Verenigde Staten | koken | vlees | 4 | 10 | 25
Broodjes met gehakt in zoete tomatensaus. Je knoeit gegarandeerd, dat hoort erbij.
- 4 hamburgerbroodjes
- 500 g rundergehakt
- 1 ui, gesnipperd
- 1 groene paprika, in kleine blokjes
- 250 g gezeefde tomaten
- 3 el ketchup
- 1 el mosterd
- 1 el worcestersaus
- 1 tl paprikapoeder
- 0.5 krop ijsbergsla, in reepjes
- 1 el olijfolie
1. Fruit de ui en de paprika 5 minuten in de olijfolie.
2. Doe het gehakt en het paprikapoeder erbij en bak het in 6 minuten rul en bruin.
3. Roer de gezeefde tomaten, de ketchup, de mosterd en de worcestersaus erdoor. Laat de saus 12 minuten zachtjes koken tot hij dik is. Proef met peper en zout.
4. Snijd de broodjes open en rooster ze 1 minuut met de snijkant in een droge koekenpan.
5. Leg wat sla op de broodjes en schep het gehakt erop. Eet de rest van de sla erbij.

=== jambalaya | Jambalaya met rookworst | Verenigde Staten | koken | vlees | 4 | 10 | 30
Rijst uit het zuiden van Amerika, met Hollandse rookworst. Alles gaart in één pan.
- 300 g rijst
- 1 rookworst, in plakjes
- 1 ui, gesnipperd
- 1 groene paprika, in blokjes
- 2 stengels bleekselderij, in plakjes
- 2 teentjes knoflook, fijngehakt
- 1 blik tomatenblokjes (400 g)
- 600 ml kippenbouillon
- 1 el cajunkruiden
- 2 el olijfolie
1. Bak de rookworst 4 minuten in de olijfolie en schep hem uit de pan.
2. Bak de ui, de paprika en de bleekselderij 6 minuten in dezelfde pan. Bak de knoflook en de cajunkruiden 1 minuut mee.
3. Roer de rijst erdoor en bak hem 1 minuut. Doe de tomatenblokjes en de bouillon erbij.
4. Leg het deksel op de pan en laat de rijst 18 minuten op laag vuur garen. Roer niet, dan blijft hij los.
5. Schep de rookworst erdoor, warm hem 2 minuten mee en proef met peper en zout.

=== gepofte-aardappel | Gepofte aardappel met chilibonen | Verenigde Staten | koken | vega | 4 | 10 | 60
Grote aardappels met een knapperige schil en een pittige bonensaus. De oven doet het werk.
- 1.2 kg grote aardappels, schoongeboend
- 1 blik kidneybonen (400 g)
- 1 blik tomatenblokjes (400 g)
- 1 blik maïs
- 1 ui, gesnipperd
- 75 g geraspte kaas
- 125 g zure room
- 2 tl komijn
- 1 tl chilipoeder
- 2 el olijfolie
1. Verwarm de oven voor op 200 °C.
2. Prik de aardappels in met een vork, wrijf ze in met de helft van de olijfolie en wat zout en bak ze 60 minuten in de oven, tot je er makkelijk een mes in steekt.
3. Fruit de ui 5 minuten in de rest van de olijfolie. Bak de komijn en het chilipoeder 1 minuut mee.
4. Doe de tomatenblokjes, de afgespoelde kidneybonen en de maïs erbij en laat de saus 15 minuten zachtjes koken. Proef met zout.
5. Snijd de aardappels kruislings in en druk ze open. Schep de bonen erin en doe de kaas en de zure room erop.

=== arroz-con-pollo | Arroz con pollo | Cuba | koken | vlees | 4 | 15 | 45
Gele rijst met kip uit één pan. De rijst neemt alle smaak van de kip op.
- 1 kg kippendijen of drumsticks, met bot
- 300 g rijst
- 1 ui, gesnipperd
- 1 rode paprika, in reepjes
- 3 teentjes knoflook, fijngehakt
- 200 g doperwten, uit de vriezer
- 2 el tomatenpuree
- 700 ml kippenbouillon
- 1 tl kurkuma
- 1 tl komijn
- 1 tl oregano
- 2 el olijfolie
1. Bestrooi de kip met peper en zout en bak hem in een grote pan in de olijfolie in 10 minuten rondom bruin. Schep hem eruit.
2. Fruit de ui en de paprika 5 minuten in dezelfde pan. Bak de knoflook, de tomatenpuree en de kruiden 1 minuut mee.
3. Roer de rijst erdoor en schenk de bouillon erbij. Leg de kip erop en breng alles aan de kook.
4. Leg het deksel op de pan en laat alles 25 minuten op laag vuur garen. Roer niet.
5. Strooi de doperwten erover, doe het deksel weer op de pan en wacht 5 minuten met het vuur uit. De kip is gaar als het vocht bij het bot helder is.
`,
};
