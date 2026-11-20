import { describe, expect, it } from "vitest";
import { restoreTimers, tabTitle, type Timer } from "../timers";
import { ingredientsInStep } from "../highlight";

const base: Timer = { id: 1, label: "Pasta", total: 600, endsAt: 10_000, done: false, pausedLeft: null };

describe("restoreTimers", () => {
  it("geeft niets bij lege of kapotte opslag", () => {
    expect(restoreTimers(null, 0)).toEqual([]);
    expect(restoreTimers("{kapot", 0)).toEqual([]);
    expect(restoreTimers('{"a":1}', 0)).toEqual([]);
  });
  it("zet timers die afliepen terwijl je weg was op klaar", () => {
    const [t] = restoreTimers(JSON.stringify([base]), 20_000);
    expect(t.done).toBe(true);
  });
  it("laat gepauzeerde timers staan", () => {
    const [t] = restoreTimers(JSON.stringify([{ ...base, pausedLeft: 5000 }]), 99_000);
    expect(t).toMatchObject({ done: false, pausedLeft: 5000 });
  });
  it("ruimt oude, afgelopen timers op", () => {
    expect(restoreTimers(JSON.stringify([base]), 10_000 + 2 * 3600_000)).toEqual([]);
  });
});

describe("tabTitle", () => {
  it("toont de timer die het eerst afloopt", () => {
    const ts = [{ ...base, id: 1, label: "Saus", endsAt: 300_000 }, { ...base, id: 2, label: "Pasta", endsAt: 120_000 }];
    expect(tabTitle(ts, 0)).toBe("2:00 Pasta");
  });
  it("meldt een afgelopen timer", () => {
    expect(tabTitle([{ ...base, done: true }], 0)).toBe("Klaar: Pasta");
  });
  it("geeft null zonder lopende timers", () => {
    expect(tabTitle([], 0)).toBeNull();
    expect(tabTitle([{ ...base, pausedLeft: 1000 }], 0)).toBeNull();
  });
});

describe("ingredientsInStep", () => {
  it("vindt de ingrediënten uit de lijst die in de stap staan", () => {
    const names = ["spaghetti", "eieren", "pecorino", "guanciale", "zwarte peper"];
    expect(ingredientsInStep("Klop de eieren los met de pecorino en peper.", names)).toEqual([1, 2, 4]);
    expect(ingredientsInStep("Kook de pasta.", names)).toEqual([]);
  });
});
