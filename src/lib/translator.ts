import { detectLanguage, recipeText, splitForLimit, translateRecipe, type Lang, type TranslatableRecipe, type Translator } from "./translate";

/**
 * Vertaaldienst kiezen.
 * - DeepL (beste kwaliteit, Europees bedrijf): zet DEEPL_API_KEY in Vercel.
 *   De gratis variant geeft 500.000 tekens per maand.
 * - Zonder sleutel: MyMemory, gratis maar met een kleine dagelijkse limiet.
 * We sturen alleen de recepttekst mee, nooit wie je bent.
 */
export function pickTranslator(env: Record<string, string | undefined> = process.env, f: typeof fetch = fetch): Translator {
  const key = env.DEEPL_API_KEY?.trim();
  if (key) return deepl(key, f);
  return myMemory(env.MYMEMORY_EMAIL?.trim(), f);
}

const DEEPL_CODES: Partial<Record<Lang, string>> = { en: "EN", de: "DE", fr: "FR", es: "ES", it: "IT", pt: "PT", tr: "TR", id: "ID" };

export function deepl(key: string, f: typeof fetch = fetch): Translator {
  const host = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  return async (texts, from) => {
    const out: string[] = [];
    // DeepL neemt maximaal 50 teksten per keer.
    for (let i = 0; i < texts.length; i += 50) {
      const res = await f(`${host}/v2/translate`, {
        method: "POST",
        headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text: texts.slice(i, i + 50), target_lang: "NL", ...(DEEPL_CODES[from] && { source_lang: DEEPL_CODES[from] }) }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`DeepL gaf fout ${res.status}`);
      const data = (await res.json()) as { translations?: { text: string }[] };
      out.push(...(data.translations ?? []).map((t) => t.text));
    }
    return out;
  };
}

export function myMemory(email: string | undefined, f: typeof fetch = fetch): Translator {
  return async (texts, from) => {
    const source = from === "other" || from === "nl" ? "en" : from;
    const one = async (text: string): Promise<string> => {
      // MyMemory neemt maximaal 500 tekens per keer.
      const parts = splitForLimit(text, 450);
      const done: string[] = [];
      for (const part of parts) {
        if (!part.trim()) {
          done.push(part);
          continue;
        }
        const url = new URL("https://api.mymemory.translated.net/get");
        url.searchParams.set("q", part.trim());
        url.searchParams.set("langpair", `${source}|nl`);
        if (email) url.searchParams.set("de", email);
        const res = await f(url, { signal: AbortSignal.timeout(10_000) });
        if (!res.ok) throw new Error(`MyMemory gaf fout ${res.status}`);
        const data = (await res.json()) as { responseStatus?: number | string; responseData?: { translatedText?: string } };
        const t = data.responseData?.translatedText;
        if (Number(data.responseStatus) !== 200 || !t || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) throw new Error("MyMemory: limiet bereikt");
        done.push(`${t}${/\s$/.test(part) ? " " : ""}`);
      }
      return done.join("").trim();
    };
    // Een paar tegelijk, niet alles in één keer.
    const out: string[] = new Array(texts.length);
    let next = 0;
    await Promise.all(
      Array.from({ length: Math.min(4, texts.length) }, async () => {
        while (next < texts.length) {
          const n = next++;
          out[n] = await one(texts[n]);
        }
      }),
    );
    return out;
  };
}

export type TranslateResult<T> = { recipe: T; from: Lang | null; failed?: boolean };

/** Langer is geen recept meer. Zo kan één tekst niet het tegoed van een hele maand opmaken. */
export const MAX_TEKENS = 30_000;

/** Vertaalt het recept als het niet in het Nederlands is. Lukt het niet, dan krijg je het origineel terug. */
export async function toDutch<T extends TranslatableRecipe>(recipe: T, translate: Translator = pickTranslator()): Promise<TranslateResult<T>> {
  const from = detectLanguage(recipeText(recipe));
  if (from === "nl" || from === "other") return { recipe, from: null };
  if (recipeText(recipe).length > MAX_TEKENS) return { recipe, from, failed: true };
  try {
    return { recipe: await translateRecipe(recipe, from, translate), from };
  } catch {
    return { recipe, from, failed: true };
  }
}
