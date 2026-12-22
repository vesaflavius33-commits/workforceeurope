import type { Language } from "./languages";

// Domeniile firmelor, ale anunțurilor și ale muncitorilor. Codul din stânga se salvează în baza de date și nu se schimbă niciodată;
// numele se pot corecta. Ordinea: cod | română | italiană | engleză | germană. „#” = grupă.
const TABLE = `
#|Construcții|Edilizia|Construction|Bau
civile|Construcții civile|Costruzioni civili|Residential and civil building|Hochbau
industriale|Construcții industriale|Costruzioni industriali|Industrial building|Industriebau
drumuri|Drumuri și poduri|Strade e ponti|Roads and bridges|Straßen- und Brückenbau
demolari|Demolări|Demolizioni|Demolition|Abbruch
excavatii|Excavații și terasamente|Scavi e movimento terra|Excavation and earthworks|Erdarbeiten
fundatii|Fundații și betoane|Fondazioni e calcestruzzo|Foundations and concrete|Fundamente und Beton
zidarie|Zidărie|Muratura|Masonry|Maurerarbeiten
structuri-metalice|Structuri metalice|Strutture metalliche|Steel structures|Stahlbau
structuri-lemn|Structuri din lemn|Strutture in legno|Timber structures|Holzbau
acoperisuri|Acoperișuri|Tetti e coperture|Roofing|Dachdeckerei
schele|Schele|Ponteggi|Scaffolding|Gerüstbau
izolatii|Izolații termice și fonice|Isolamento termico e acustico|Thermal and sound insulation|Wärme- und Schalldämmung
hidroizolatii|Hidroizolații|Impermeabilizzazioni|Waterproofing|Abdichtung
fatade|Fațade|Facciate|Facades|Fassaden
rigips|Rigips și tavane false|Cartongesso e controsoffitti|Drywall and suspended ceilings|Trockenbau
zugraveli|Zugrăveli și vopsitorie|Tinteggiatura e verniciatura|Painting and decorating|Malerarbeiten
tencuieli|Tencuieli|Intonaci|Plastering|Putzarbeiten
gresie|Gresie și faianță|Posa di piastrelle|Tiling|Fliesenarbeiten
pardoseli|Parchet și pardoseli|Parquet e pavimenti|Flooring|Parkett und Bodenbeläge
tamplarie-pvc|Tâmplărie PVC și aluminiu|Serramenti in PVC e alluminio|PVC and aluminium joinery|Kunststoff- und Aluminiumbau
usi-ferestre|Uși și ferestre|Porte e finestre|Doors and windows|Türen und Fenster
renovari|Renovări complete|Ristrutturazioni complete|Full renovations|Komplettsanierung
restaurare|Restaurare clădiri vechi|Restauro di edifici storici|Restoration of old buildings|Altbaurestaurierung
prefabricate|Case prefabricate|Case prefabbricate|Prefabricated houses|Fertighäuser
piscine|Piscine|Piscine|Swimming pools|Schwimmbadbau
#|Instalații și energie|Impianti ed energia|Installations and energy|Haustechnik und Energie
electrice|Instalații electrice|Impianti elettrici|Electrical installations|Elektroinstallation
sanitare|Instalații sanitare|Impianti idraulici|Plumbing|Sanitärinstallation
gaz|Instalații de gaz|Impianti del gas|Gas installations|Gasinstallation
incalzire|Încălzire și centrale termice|Riscaldamento e caldaie|Heating and boilers|Heizungsbau
climatizare|Climatizare și ventilație|Climatizzazione e ventilazione|Air conditioning and ventilation|Klima- und Lüftungstechnik
fotovoltaice|Panouri fotovoltaice|Pannelli fotovoltaici|Solar panels|Photovoltaik
pompe-caldura|Pompe de căldură|Pompe di calore|Heat pumps|Wärmepumpen
automatizari|Automatizări|Automazione|Automation|Automatisierung
alarme|Sisteme de alarmă și supraveghere|Allarmi e videosorveglianza|Alarm and surveillance systems|Alarm- und Überwachungstechnik
incendiu|Protecție la incendiu|Antincendio|Fire protection|Brandschutz
fibra|Rețele și fibră optică|Reti e fibra ottica|Networks and fibre optics|Netzwerke und Glasfaser
lifturi|Lifturi|Ascensori|Lifts|Aufzüge
statii-incarcare|Stații de încărcare auto|Stazioni di ricarica auto|Vehicle charging stations|Ladestationen
#|Industrie și producție|Industria e produzione|Industry and manufacturing|Industrie und Produktion
sudura|Sudură și confecții metalice|Saldatura e carpenteria metallica|Welding and metalwork|Schweiß- und Metallarbeiten
cnc|Prelucrări mecanice și CNC|Lavorazioni meccaniche e CNC|Machining and CNC|Zerspanung und CNC
mentenanta-industriala|Mentenanță industrială|Manutenzione industriale|Industrial maintenance|Industrieinstandhaltung
montaj-utilaje|Montaj utilaje|Montaggio macchinari|Machinery installation|Maschinenmontage
mobila|Mobilă și tâmplărie|Mobili e falegnameria|Furniture and carpentry|Möbel und Schreinerei
sticla|Sticlă|Vetro|Glass|Glas
plastic|Mase plastice|Materie plastiche|Plastics|Kunststoffe
textile|Textile și confecții|Tessile e abbigliamento|Textiles and clothing|Textil und Bekleidung
incaltaminte|Pielărie și încălțăminte|Pelletteria e calzature|Leather goods and footwear|Lederwaren und Schuhe
ceramica|Ceramică|Ceramica|Ceramics|Keramik
marmura|Marmură și piatră|Marmo e pietra|Marble and stone|Marmor und Naturstein
ambalaje|Ambalaje|Imballaggi|Packaging|Verpackung
tipografie|Tipografie|Tipografia|Printing|Druckerei
electronica|Electronică|Elettronica|Electronics|Elektronik
chimica|Industria chimică|Industria chimica|Chemical industry|Chemische Industrie
#|Transport și logistică|Trasporti e logistica|Transport and logistics|Transport und Logistik
marfa-intern|Transport marfă intern|Trasporto merci nazionale|Domestic freight|Güterverkehr national
marfa-international|Transport marfă internațional|Trasporto merci internazionale|International freight|Güterverkehr international
persoane|Transport persoane|Trasporto persone|Passenger transport|Personenbeförderung
frigorific|Transport frigorific|Trasporto refrigerato|Refrigerated transport|Kühltransport
agabaritic|Transport agabaritic|Trasporti eccezionali|Oversized transport|Schwertransport
curierat|Curierat și livrări|Corriere e consegne|Courier and deliveries|Kurier und Lieferung
mutari|Mutări|Traslochi|Removals|Umzüge
depozitare|Depozitare|Magazzinaggio|Warehousing|Lagerung
logistica|Logistică și distribuție|Logistica e distribuzione|Logistics and distribution|Logistik und Vertrieb
vama|Expediții și vamă|Spedizioni e dogana|Freight forwarding and customs|Spedition und Zoll
#|Auto și utilaje|Auto e macchinari|Vehicles and machinery|Fahrzeuge und Maschinen
service-auto|Service auto|Officina auto|Car repair|Autowerkstatt
tinichigerie|Tinichigerie și vopsitorie auto|Carrozzeria|Car body and paint shop|Karosserie und Lackiererei
anvelope|Anvelope|Pneumatici|Tyres|Reifen
piese-auto|Piese auto|Ricambi auto|Car parts|Autoteile
tractari|Tractări auto|Soccorso stradale|Vehicle towing|Abschleppdienst
inchirieri-auto|Închirieri auto|Noleggio auto|Car rental|Autovermietung
inchirieri-utilaje|Închirieri utilaje|Noleggio macchinari|Machinery rental|Maschinenvermietung
reparatii-utilaje|Reparații utilaje|Riparazione macchinari|Machinery repair|Maschinenreparatur
#|Agricultură și mediu|Agricoltura e ambiente|Agriculture and environment|Landwirtschaft und Umwelt
agricultura|Agricultură|Agricoltura|Farming|Landwirtschaft
zootehnie|Zootehnie|Zootecnia|Livestock farming|Viehzucht
viticultura|Viticultură|Viticoltura|Vine growing|Weinbau
sere|Sere și legumicultură|Serre e orticoltura|Greenhouses and vegetables|Gewächshäuser und Gemüsebau
silvicultura|Silvicultură și lemn|Silvicoltura e legname|Forestry and timber|Forstwirtschaft und Holz
gradini|Grădini și spații verzi|Giardini e aree verdi|Gardens and green spaces|Garten- und Landschaftsbau
reciclare|Reciclare și deșeuri|Riciclo e rifiuti|Recycling and waste|Recycling und Entsorgung
apa|Tratarea apei|Trattamento delle acque|Water treatment|Wasseraufbereitung
#|Alimentație și ospitalitate|Alimentare e ospitalità|Food and hospitality|Lebensmittel und Gastgewerbe
restaurante|Restaurante|Ristoranti|Restaurants|Restaurants
catering|Catering|Catering|Catering|Catering
hoteluri|Hoteluri și pensiuni|Hotel e pensioni|Hotels and guest houses|Hotels und Pensionen
baruri|Baruri și cafenele|Bar e caffetterie|Bars and cafés|Bars und Cafés
panificatie|Panificație și patiserie|Panetteria e pasticceria|Bakery and pastry|Bäckerei und Konditorei
carne|Carne și mezeluri|Carni e salumi|Meat and cold cuts|Fleisch und Wurstwaren
lactate|Lactate|Latticini|Dairy|Milchprodukte
bauturi|Băuturi și vinuri|Bevande e vini|Drinks and wine|Getränke und Weine
productie-alimentara|Producție alimentară|Produzione alimentare|Food production|Lebensmittelproduktion
distributie-alimentara|Distribuție alimentară|Distribuzione alimentare|Food distribution|Lebensmittelvertrieb
#|Comerț|Commercio|Trade|Handel
ridicata|Comerț cu ridicata|Commercio all'ingrosso|Wholesale|Großhandel
amanuntul|Comerț cu amănuntul|Commercio al dettaglio|Retail|Einzelhandel
materiale-constructii|Materiale de construcții|Materiali edili|Building materials|Baustoffe
magazine-online|Magazine online|Negozi online|Online shops|Onlineshops
import-export|Import și export|Import ed export|Import and export|Import und Export
echipamente-protectie|Echipamente de protecție|Dispositivi di protezione|Protective equipment|Schutzausrüstung
#|Curățenie și întreținere|Pulizie e manutenzione|Cleaning and maintenance|Reinigung und Instandhaltung
curatenie-birouri|Curățenie birouri|Pulizia uffici|Office cleaning|Büroreinigung
curatenie-industriala|Curățenie industrială|Pulizie industriali|Industrial cleaning|Industriereinigung
curatenie-santier|Curățenie după șantier|Pulizie di fine cantiere|Post-construction cleaning|Bauendreinigung
spalatorie|Spălătorie și curățătorie|Lavanderia|Laundry and dry cleaning|Wäscherei und Reinigung
dezinsectie|Dezinsecție și deratizare|Disinfestazione e derattizzazione|Pest control|Schädlingsbekämpfung
administrare-cladiri|Administrare clădiri|Gestione edifici|Building management|Gebäudeverwaltung
paza|Pază și securitate|Vigilanza e sicurezza|Security services|Sicherheitsdienst
#|Servicii pentru firme|Servizi alle imprese|Business services|Dienstleistungen für Firmen
contabilitate|Contabilitate|Contabilità|Accounting|Buchhaltung
fiscal|Consultanță fiscală|Consulenza fiscale|Tax consulting|Steuerberatung
juridic|Servicii juridice|Servizi legali|Legal services|Rechtsberatung
consultanta|Consultanță pentru afaceri|Consulenza aziendale|Business consulting|Unternehmensberatung
fonduri|Proiecte și fonduri europene|Progetti e fondi europei|EU projects and funding|EU-Projekte und Fördermittel
asigurari|Asigurări|Assicurazioni|Insurance|Versicherungen
securitatea-muncii|Securitatea muncii|Sicurezza sul lavoro|Occupational safety|Arbeitssicherheit
traduceri|Traduceri|Traduzioni|Translations|Übersetzungen
formare|Formare profesională|Formazione professionale|Vocational training|Berufliche Weiterbildung
imobiliare|Imobiliare|Immobiliare|Real estate|Immobilien
call-center|Call center|Call center|Call centre|Callcenter
#|IT, media și evenimente|IT, media ed eventi|IT, media and events|IT, Medien und Events
programare|Programare și aplicații|Software e applicazioni|Software and apps|Software und Apps
web|Site-uri web|Siti web|Websites|Webseiten
mentenanta-it|Mentenanță IT|Assistenza IT|IT support|IT-Support
marketing|Marketing și publicitate|Marketing e pubblicità|Marketing and advertising|Marketing und Werbung
design-grafic|Design grafic|Grafica|Graphic design|Grafikdesign
foto-video|Foto și video|Foto e video|Photo and video|Foto und Video
reclame|Panouri și reclame luminoase|Insegne e pannelli luminosi|Signs and illuminated advertising|Schilder und Leuchtreklame
evenimente|Organizare evenimente|Organizzazione eventi|Event planning|Eventorganisation
scene|Scene, sunet și lumini|Palchi, audio e luci|Stages, sound and lighting|Bühnen-, Ton- und Lichttechnik
#|Proiectare|Progettazione|Design and engineering|Planung
arhitectura|Arhitectură|Architettura|Architecture|Architektur
inginerie|Inginerie și proiectare|Ingegneria e progettazione|Engineering and design|Ingenieurwesen und Planung
topografie|Topografie și cadastru|Topografia e catasto|Surveying and land registry|Vermessung und Kataster
design-interior|Design interior|Design d'interni|Interior design|Innenarchitektur
diriginte|Dirigenție de șantier|Direzione lavori|Site supervision|Bauleitung
audit-energetic|Audit energetic|Audit energetico|Energy audit|Energieberatung
#|Sănătate, îngrijire și educație|Salute, assistenza e istruzione|Health, care and education|Gesundheit, Pflege und Bildung
medicale|Servicii medicale|Servizi medici|Medical services|Medizinische Dienste
ingrijire|Îngrijire persoane|Assistenza alle persone|Personal care|Pflege und Betreuung
echipamente-medicale|Echipamente medicale|Dispositivi medici|Medical equipment|Medizintechnik
infrumusetare|Înfrumusețare|Estetica|Beauty|Kosmetik
sport|Sport și recreere|Sport e tempo libero|Sport and leisure|Sport und Freizeit
educatie|Educație și creșe|Istruzione e asili nido|Education and nurseries|Bildung und Kitas
veterinar|Servicii veterinare|Servizi veterinari|Veterinary services|Tierärztliche Dienste
#||||
alt|Alt domeniu|Altro settore|Other industry|Andere Branche
`;

type Names = Record<Language, string>;

export const INDUSTRIES: { group: Names; items: { id: string; names: Names }[] }[] = [];
for (const line of TABLE.trim().split("\n")) {
  const [id, ro, it, en, de] = line.trim().split("|");
  if (id === "#") INDUSTRIES.push({ group: { ro, it, en, de }, items: [] });
  else INDUSTRIES[INDUSTRIES.length - 1].items.push({ id, names: { ro, it, en, de } });
}

export function industriesInAlphabeticalOrder(language: Language) {
  const collator = new Intl.Collator(language, { sensitivity: "base" });
  return INDUSTRIES.map(({ group, items }) => ({
    group,
    items: [...items].sort((a, b) => collator.compare(a.names[language], b.names[language])),
  })).sort((a, b) => {
    if (!a.group[language]) return b.group[language] ? 1 : 0;
    if (!b.group[language]) return -1;
    return collator.compare(a.group[language], b.group[language]);
  });
}

const byId = new Map(INDUSTRIES.flatMap((g) => g.items).map((i) => [i.id, i.names]));

// Domeniile unui muncitor stau într-un singur text, despărțite prin virgulă (supabase/categorii-mai-multe.sql).
export const MAX_WORKER_INDUSTRIES = 10;
export const splitIndustries = (category: string) => category.split(",").filter((id) => byId.has(id));

// A câta grupă este (pentru culoarea afișului); -1 = necunoscut.
export const industryGroup = (id: string) => INDUSTRIES.findIndex((g) => g.items.some((i) => i.id === splitIndustries(id)[0]));

export function industryName(id: string, language: Language) {
  return byId.get(id)?.[language] ?? id;
}
