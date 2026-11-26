/**
 * Keukenspullen: welke pannen en apparaten heb je nodig voor je recepten?
 * We lezen de stappen ("bak in een koekenpan", "pureer met de staafmixer") en tellen per ding hoe vaak het voorkomt.
 */

export interface Tool {
  id: string;
  name: string;
  /** Woorden in de stappen die bij dit ding horen. */
  match: RegExp;
  /** Hoort in elke keuken; tonen we ook als je nog geen recepten hebt. */
  basic: boolean;
}

// Volgorde telt niet; elk ding telt los. Let op: "pan" alleen telt als koekenpan of kookpan via de woorden eromheen.
export const TOOLS: Tool[] = [
  { id: "koekenpan", name: "Koekenpan", match: /koekenpan|bakpan|grillpan|\bin de pan (bakken|bak)|\bbak\b.*\bin (een|de) pan\b/, basic: true },
  { id: "kookpan", name: "Kookpan", match: /kookpan|soeppan|braadpan|\bpan met (kokend )?water\b|\bbreng .* aan de kook\b|\bkook (de|het) /, basic: true },
  { id: "wok", name: "Wok", match: /\bwok\b|wokken|roerbak/, basic: false },
  { id: "ovenschaal", name: "Ovenschaal", match: /ovenschaal|ovenschotel|ovenvaste schaal|ovenvaste vorm|braadslee/, basic: true },
  { id: "bakplaat", name: "Bakplaat en bakpapier", match: /bakplaat|bakpapier|bakblik/, basic: true },
  { id: "springvorm", name: "Springvorm of taartvorm", match: /springvorm|taartvorm|cakevorm|cakeblik|muffinvorm|muffinblik|bakvorm/, basic: false },
  { id: "snijplank", name: "Goed mes en snijplank", match: /snijplank|\bsnijd|\bsnipper|\bhak\b|in blokjes|in plakjes|in reepjes/, basic: true },
  { id: "rasp", name: "Rasp", match: /\brasp|geraspt/, basic: true },
  { id: "dunschiller", name: "Dunschiller", match: /dunschiller|\bschil\b|geschild/, basic: true },
  { id: "vergiet", name: "Vergiet", match: /vergiet|\bgiet\b.*\baf\b|\blaat uitlekken|\baf ?gieten/, basic: true },
  { id: "staafmixer", name: "Staafmixer", match: /staafmixer|\bpureer|\bglad mixen/, basic: false },
  { id: "blender", name: "Blender of keukenmachine", match: /blender|keukenmachine|foodprocessor|hakmolen/, basic: false },
  { id: "mixer", name: "Mixer", match: /\bmixer\b|handmixer|\bklop\b.*\b(stijf|luchtig|schuimig)|stijfgeklopt/, basic: false },
  { id: "garde", name: "Garde", match: /\bgarde\b|\bklop\b/, basic: true },
  { id: "beslagkom", name: "Mengkom", match: /mengkom|beslagkom|\bkom\b/, basic: true },
  { id: "pollepel", name: "Spatel en pollepel", match: /spatel|pollepel|houten lepel|schep(spaan)?\b|\broer\b/, basic: true },
  { id: "weegschaal", name: "Keukenweegschaal", match: /weegschaal|\bweeg\b|afwegen/, basic: false },
  { id: "maatbeker", name: "Maatbeker", match: /maatbeker|maatkan/, basic: false },
  { id: "deegroller", name: "Deegroller", match: /deegroller|rol (het|de) deeg|\buitrollen|rol .* uit\b/, basic: false },
  { id: "airfryer", name: "Airfryer", match: /airfryer/, basic: false },
  { id: "slowcooker", name: "Slowcooker", match: /slowcooker|slow cooker/, basic: false },
  { id: "vijzel", name: "Vijzel", match: /vijzel/, basic: false },
  { id: "thermometer", name: "Vleesthermometer", match: /thermometer|kerntemperatuur/, basic: false },
  { id: "zeef", name: "Zeef", match: /\bzeef\b|\bzeef het|\bzeven\b|zeef de/, basic: false },
];

export interface RecipeSteps {
  id: string;
  title: string;
  steps: string[];
}

export interface ToolNeed {
  tool: Tool;
  /** Recepten die dit ding nodig hebben (titels, zonder dubbele). */
  recipes: { id: string; title: string }[];
}

export function toolsInText(text: string): Tool[] {
  const t = text.toLowerCase();
  return TOOLS.filter((tool) => tool.match.test(t));
}

/** Welke spullen je recepten nodig hebben, de meest gebruikte eerst. Zonder recepten: de basis. */
export function toolsFor(recipes: RecipeSteps[]): ToolNeed[] {
  const byTool = new Map<string, ToolNeed>();
  for (const r of recipes) {
    for (const tool of toolsInText(r.steps.join("\n"))) {
      const need = byTool.get(tool.id) ?? { tool, recipes: [] };
      need.recipes.push({ id: r.id, title: r.title });
      byTool.set(tool.id, need);
    }
  }
  if (!byTool.size) return TOOLS.filter((t) => t.basic).map((tool) => ({ tool, recipes: [] }));
  return [...byTool.values()].sort(
    (a, b) => b.recipes.length - a.recipes.length || TOOLS.indexOf(a.tool) - TOOLS.indexOf(b.tool),
  );
}
