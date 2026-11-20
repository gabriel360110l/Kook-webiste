import { describe, expect, it, vi } from "vitest";
import { convertUnit, detectLanguage, fahrenheitToCelsius, splitForLimit, translateRecipe } from "../translate";
import { deepl, myMemory, toDutch } from "../translator";

describe("detectLanguage", () => {
  it("herkent Nederlands", () => {
    expect(detectLanguage("Snijd de ui fijn en bak hem 5 minuten in de pan met een eetlepel olie.")).toBe("nl");
    expect(detectLanguage("Kook de pasta volgens de verpakking. Voeg de saus toe en roer even door.")).toBe("nl");
  });
  it("herkent Engels", () => {
    expect(detectLanguage("Chop the onion and cook it for 5 minutes with a tablespoon of oil until soft.")).toBe("en");
    expect(detectLanguage("2 cups flour\n1 tsp salt\nMix the flour and the salt, then add water.")).toBe("en");
  });
  it("herkent andere talen", () => {
    expect(detectLanguage("Añadir la cebolla y cocinar durante 5 minutos con una cucharada de aceite y sal.")).toBe("es");
    expect(detectLanguage("Zwiebel schneiden und mit etwas Salz und Pfeffer 5 Minuten braten, dann die Sahne dazu geben.")).toBe("de");
    expect(detectLanguage("Aggiungere la cipolla e cuocere per 5 minuti con un cucchiaio di olio e sale.")).toBe("it");
  });
  it("twijfelt niet bij te weinig tekst", () => {
    expect(detectLanguage("Pad thai")).toBe("other");
    expect(detectLanguage("")).toBe("other");
  });
});

describe("eenheden en temperatuur", () => {
  it("rekent Amerikaanse maten om", () => {
    expect(convertUnit({ quantity: 2, unit: "tbsp", name: "butter" })).toEqual({ quantity: 2, unit: "el", name: "butter" });
    expect(convertUnit({ quantity: 1, unit: "lb", name: "beef" })).toEqual({ quantity: 450, unit: "g", name: "beef" });
    expect(convertUnit({ quantity: 8, unit: "oz", name: "cheese" })).toEqual({ quantity: 230, unit: "g", name: "cheese" });
    expect(convertUnit({ quantity: 3, unit: "g", name: "zout" })).toEqual({ quantity: 3, unit: "g", name: "zout" });
  });
  it("zet Fahrenheit om naar Celsius", () => {
    expect(fahrenheitToCelsius("Preheat the oven to 350°F.")).toBe("Preheat the oven to 175 °C.");
    expect(fahrenheitToCelsius("Bake at 425 F for 20 minutes")).toBe("Bake at 220 °C for 20 minutes");
    expect(fahrenheitToCelsius("Use 2 Fresh eggs")).toBe("Use 2 Fresh eggs");
  });
});

describe("splitForLimit", () => {
  it("knipt op zinnen", () => {
    const text = "Eerste zin hier. Tweede zin daar. Derde zin.";
    const parts = splitForLimit(text, 20);
    expect(parts.join("")).toBe(text);
    expect(parts.every((p) => p.length <= 20)).toBe(true);
  });
});

const fakeDutch = async (texts: string[]) => texts.map((t) => `NL:${t}`);

describe("translateRecipe", () => {
  it("vertaalt tekst maar laat hoeveelheden staan", async () => {
    const r = await translateRecipe(
      { title: "Pancakes", description: "", ingredients: [{ quantity: 1, unit: "cup", name: "flour" }], steps: ["Heat the pan to 400°F."] },
      "en",
      fakeDutch,
    );
    expect(r.title).toBe("NL:Pancakes");
    expect(r.description).toBe("");
    expect(r.ingredients).toEqual([{ quantity: 1, unit: "kop", name: "NL:flour" }]);
    expect(r.steps).toEqual(["NL:Heat the pan to 205 °C."]);
  });
});

describe("toDutch", () => {
  const english = { title: "Easy pancakes", ingredients: [{ quantity: 2, unit: "cups", name: "flour" }], steps: ["Mix the flour with the milk and the eggs until smooth.", "Cook for 2 minutes on each side."] };
  it("laat Nederlandse recepten met rust", async () => {
    const t = vi.fn(fakeDutch);
    const nl = { title: "Pannenkoeken", steps: ["Meng de bloem met de melk en een ei tot een glad beslag."] };
    expect(await toDutch(nl, t)).toEqual({ recipe: nl, from: null });
    expect(t).not.toHaveBeenCalled();
  });
  it("vertaalt Engelse recepten", async () => {
    const res = await toDutch(english, fakeDutch);
    expect(res.from).toBe("en");
    expect(res.recipe.title).toBe("NL:Easy pancakes");
  });
  it("geeft het origineel terug als vertalen mislukt", async () => {
    const res = await toDutch(english, async () => {
      throw new Error("weg");
    });
    expect(res).toEqual({ recipe: english, from: "en", failed: true });
  });
});

describe("vertaaldiensten", () => {
  it("DeepL krijgt de juiste vraag", async () => {
    const f = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      return new Response(JSON.stringify({ translations: body.text.map((t: string) => ({ text: `nl ${t}` })) }));
    });
    const out = await deepl("abc:fx", f as unknown as typeof fetch)(["flour", "salt"], "en");
    expect(out).toEqual(["nl flour", "nl salt"]);
    const [url, init] = f.mock.calls[0];
    expect(String(url)).toBe("https://api-free.deepl.com/v2/translate");
    expect(JSON.parse(String(init?.body))).toMatchObject({ target_lang: "NL", source_lang: "EN" });
    expect((init?.headers as Record<string, string>).Authorization).toBe("DeepL-Auth-Key abc:fx");
  });
  it("MyMemory per tekst, en stopt bij de limiet", async () => {
    const f = vi.fn(async (url: string | URL | Request) => {
      const q = new URL(String(url)).searchParams.get("q");
      return new Response(JSON.stringify({ responseStatus: 200, responseData: { translatedText: `nl ${q}` } }));
    });
    expect(await myMemory(undefined, f as unknown as typeof fetch)(["flour", "salt"], "en")).toEqual(["nl flour", "nl salt"]);
    expect(new URL(String(f.mock.calls[0][0])).searchParams.get("langpair")).toBe("en|nl");

    const limited = vi.fn(async () => new Response(JSON.stringify({ responseStatus: 429, responseData: { translatedText: "MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS" } })));
    await expect(myMemory(undefined, limited as unknown as typeof fetch)(["flour"], "en")).rejects.toThrow();
  });
});
