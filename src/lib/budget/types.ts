export type WinkelId = "dirk" | "lidl" | "jumbo" | "ah";
export const WINKELS: { id: WinkelId; naam: string }[] = [
  { id: "dirk", naam: "Dirk" },
  { id: "lidl", naam: "Lidl" },
  { id: "jumbo", naam: "Jumbo" },
  { id: "ah", naam: "Albert Heijn" },
];
export const winkelNaam = (id: WinkelId) => WINKELS.find((w) => w.id === id)?.naam ?? id;

/** "vis" en "mosterd" staan ook op ingrediënten, maar vragen we niet: vis zit al in de dieetkeuze. */
export type Allergeen = "gluten" | "melk" | "noten" | "ei" | "schaaldieren" | "sesam" | "soja" | "vis" | "mosterd";
export type Soort = "rund" | "kip" | "varken" | "vis";
export type Dieet = "alles" | "pesco" | "vega" | "vegan";
export type Apparaat = "kookplaat" | "oven" | "blender";

export const MAX_PERSONEN = 8;
export const MIN_BUDGET = 10;
export const MAX_BUDGET = 250;

export interface Voorkeuren {
  winkel: WinkelId;
  /** Op welke dagen je kookt, maandag = 0. */
  dagen: number[];
  /** Vooruit koken: één gerecht voor twee dagen. */
  vooruit: boolean;
  personen: number;
  dieet: Dieet;
  /** Wat er niet in mag zitten. */
  zonder: Allergeen[];
  /** Soorten vlees en vis die je lust. */
  soorten: Soort[];
  apparaten: Apparaat[];
  budget: number;
}

export const STANDAARD: Voorkeuren = {
  winkel: "dirk",
  dagen: [0, 1, 2, 3, 4, 5, 6],
  vooruit: false,
  personen: 2,
  dieet: "alles",
  zonder: [],
  soorten: ["rund", "kip", "varken", "vis"],
  apparaten: ["kookplaat", "oven", "blender"],
  budget: 60,
};

/** Een gerecht waarvan we elk ingrediënt kennen, dus met prijs en voedingswaarde. */
export interface Gerecht {
  /** "ontdek:slug" of "eigen:uuid". */
  id: string;
  /** Bij een bewaard Ontdek-recept: het id dat het daarvoor had, zodat een oud menu het nog vindt. */
  ook?: string;
  titel: string;
  foto: string;
  minuten: number | null;
  porties: number;
  dieet: "vlees" | "vis" | "vega" | "vegan";
  favoriet: boolean;
  soorten: Soort[];
  allergenen: Allergeen[];
  apparaten: Apparaat[];
  /** Gram of ml per product, voor `porties` personen. */
  nodig: Record<string, number>;
  kast: string[];
  /** Per portie: kcal, eiwit, koolhydraten, vet. */
  voeding: Voeding;
}

export interface Voeding {
  kcal: number;
  eiwit: number;
  koolhydraten: number;
  vet: number;
}
