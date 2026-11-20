import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EN } from "../i18n-en";
import { parseLocale, parseTheme, translate } from "../i18n";

const SRC = join(__dirname, "..", "..");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === "__tests__" ? [] : files(p);
    return /\.(tsx?|ts)$/.test(name) && !p.endsWith("i18n-en.ts") ? [p] : [];
  });
}

const code = files(SRC).map((f) => readFileSync(f, "utf8"));
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("vertalingen", () => {
  it("elke t(\"…\") in de code heeft een Engelse vertaling", () => {
    const used = new Set<string>();
    for (const src of code) for (const m of src.matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) used.add(JSON.parse(`"${m[1]}"`));
    const missing = [...used].filter((k) => k && !(k in EN));
    expect(missing).toEqual([]);
  });

  it("elke vertaling wordt nog gebruikt", () => {
    const all = code.join("\n");
    const unused = Object.keys(EN).filter((k) => !all.includes(JSON.stringify(k).slice(1, -1)));
    expect(unused).toEqual([]);
  });

  it("de {plekjes} zijn in beide talen hetzelfde", () => {
    const wrong = Object.entries(EN).filter(([nl, en]) => placeholders(nl).join() !== placeholders(en).join());
    expect(wrong).toEqual([]);
  });

  it("vult plekjes in en valt terug op Nederlands", () => {
    expect(translate("en", "{n} ingrediënten op je lijst", { n: 3 })).toBe("3 ingredients on your list");
    expect(translate("nl", "{n} ingrediënten op je lijst", { n: 3 })).toBe("3 ingrediënten op je lijst");
    expect(translate("en", "Bestaat niet in de lijst")).toBe("Bestaat niet in de lijst");
  });

  it("leest taal en thema veilig uit een cookie", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("fr")).toBe("nl");
    expect(parseLocale(undefined)).toBe("nl");
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("blauw")).toBe("system");
  });
});
