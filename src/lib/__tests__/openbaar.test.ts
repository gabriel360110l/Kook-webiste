import { describe, expect, it } from "vitest";
import { bioProblem, containsBlockedWord, containsLink, fitWithin, isReportReason, normalizeUsername, publishProblems, usernameProblem } from "../openbaar";

describe("gebruikersnaam", () => {
  it("maakt er een nette naam van", () => {
    expect(normalizeUsername("  Gabriël de Kok ")).toBe("gabriel_de_kok");
    expect(normalizeUsername("Oma.Annie-62!")).toBe("oma_annie_62");
    expect(normalizeUsername("a".repeat(40))).toHaveLength(24);
  });

  it("keurt goede namen goed en slechte af", () => {
    expect(usernameProblem("sanne_kookt")).toBeNull();
    expect(usernameProblem("ab")).not.toBeNull();
    expect(usernameProblem("Hoofdletter")).not.toBeNull();
    expect(usernameProblem("beheer")).not.toBeNull();
    expect(usernameProblem("kanker_kok")).not.toBeNull();
  });
});

describe("verboden woorden", () => {
  it("vindt scheldwoorden, ook met cijfers of aan elkaar", () => {
    expect(containsBlockedWord("Wat een kut recept")).toBe(true);
    expect(containsBlockedWord("f4ckshit")).toBe(true);
    expect(containsBlockedWord("SH1T")).toBe(true);
  });

  it("laat gewone keukenwoorden staan", () => {
    expect(containsBlockedWord("Kutjes? Nee: kruidnoten met kaneel")).toBe(false);
    expect(containsBlockedWord("Sushi met zalm en sesam")).toBe(false);
    expect(containsBlockedWord("Hutspot uit Essex")).toBe(false);
    expect(containsBlockedWord("Stamppot boerenkool met rookworst")).toBe(false);
  });
});

describe("profieltekst", () => {
  it("weigert links", () => {
    expect(containsLink("kijk op www.koopnu.com")).toBe(true);
    expect(containsLink("https://spam.example")).toBe(true);
    expect(containsLink("Ik kook graag Italiaans.")).toBe(false);
    expect(bioProblem("bestel via goedkoop.shop")).not.toBeNull();
    expect(bioProblem("Thuiskok uit Utrecht")).toBeNull();
    expect(bioProblem("x".repeat(301))).not.toBeNull();
  });
});

describe("openbaar maken", () => {
  const good = { title: "Stamppot boerenkool", description: "", source_type: "zelf", ingredientCount: 4, stepCount: 3 };

  it("een compleet eigen recept mag", () => {
    expect(publishProblems(good)).toEqual([]);
  });

  it("geïmporteerde of halve recepten niet", () => {
    expect(publishProblems({ ...good, source_type: "tiktok" })).toHaveLength(1);
    expect(publishProblems({ ...good, ingredientCount: 1, stepCount: 0 })).toHaveLength(2);
    expect(publishProblems({ ...good, title: "ok" })).toHaveLength(1);
  });

  it("kent de meldredenen", () => {
    expect(isReportReason("spam")).toBe(true);
    expect(isReportReason("hack")).toBe(false);
  });
});

describe("foto verkleinen", () => {
  it("houdt de verhouding en vergroot nooit", () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(900, 1600, 1600)).toEqual({ width: 900, height: 1600 });
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });
});
