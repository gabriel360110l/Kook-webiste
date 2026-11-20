import { describe, expect, it } from "vitest";
import { findPrepTasks, ovenTemperature } from "../prep";

describe("ovenTemperature", () => {
  it("leest graden en °C", () => {
    expect(ovenTemperature("Bak 25 min op 180 graden")).toBe(180);
    expect(ovenTemperature("Oven op 200°C")).toBe(200);
    expect(ovenTemperature("Oven op 200 ℃")).toBe(200);
  });
  it("rekent Fahrenheit om", () => {
    expect(ovenTemperature("Preheat oven to 350°F")).toBe(175);
    expect(ovenTemperature("Bake at 400 F")).toBe(205);
  });
  it("negeert getallen zonder eenheid", () => {
    expect(ovenTemperature("Voeg 200 g bloem toe")).toBeNull();
  });
});

describe("findPrepTasks", () => {
  it("zet voorverwarmen vooraan, ook als het pas in stap 3 staat", () => {
    const tasks = findPrepTasks(["Snijd de groenten.", "Meng met olie.", "Verwarm de oven voor op 200 graden hetelucht.", "Bak 25 minuten."]);
    expect(tasks[0]).toMatchObject({ kind: "oven", text: "Verwarm de oven voor op 200 °C (hetelucht)", step: 2 });
    expect(tasks[0].timer?.seconds).toBe(600);
  });

  it("leidt voorverwarmen af uit een bakstap met temperatuur", () => {
    const tasks = findPrepTasks(["Meng alles.", "Zet 30 minuten in de oven op 180°C."]);
    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({ kind: "oven", text: "Verwarm de oven voor op 180 °C", step: 1 });
  });

  it("vindt water opzetten voor pasta", () => {
    const tasks = findPrepTasks(["Breng een grote pan gezouten water aan de kook.", "Bak het spek."]);
    expect(tasks.map((t) => t.kind)).toEqual(["water"]);
  });

  it("waarschuwt voor lange wachttijden, niet voor korte", () => {
    expect(findPrepTasks(["Laat het vlees 2 uur marineren."])[0]).toMatchObject({ kind: "wachten", text: "Let op: in stap 1 moet het 2 uur wachten" });
    expect(findPrepTasks(["Laat 5 minuten rusten."])).toEqual([]);
    expect(findPrepTasks(["Week de bonen een nacht in water."])[0].kind).toBe("wachten");
    expect(findPrepTasks(["Laat de bonen een nacht weken."])[0].text).toBe("Let op: in stap 1 moet het een nacht wachten");
  });

  it("vindt bakvorm en kamertemperatuur", () => {
    const kinds = findPrepTasks(["Klop de zachte boter met suiker.", "Vet een cakevorm in.", "Bak 50 min op 175 graden."]).map((t) => t.kind);
    expect(kinds).toEqual(["oven", "kamertemperatuur", "bakvorm"]);
  });

  it("werkt ook met Engelse recepten", () => {
    const kinds = findPrepTasks(["Preheat the oven to 375°F.", "Grease a baking pan.", "Bring a pot of water to a boil."]).map((t) => t.kind);
    expect(kinds).toEqual(["oven", "water", "bakvorm"]);
  });

  it("geeft niets voor een simpel recept", () => {
    expect(findPrepTasks(["Snijd de tomaten.", "Meng met basilicum."])).toEqual([]);
  });
});
