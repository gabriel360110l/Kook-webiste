import { describe, expect, it } from "vitest";
import { leesGevuld, magVullen, videosOp, wekenOp } from "../site-grenzen";

describe("één week per maand", () => {
  const g = { maand: "2026-12", maandag: "2026-12-21" };
  it("de eerste week en dezelfde week opnieuw mag", () => {
    expect(magVullen(null, "2026-12-21", "2026-12-25")).toBe(true);
    expect(magVullen(g, "2026-12-21", "2026-12-25")).toBe(true);
  });
  it("een andere week pas in de volgende maand", () => {
    expect(magVullen(g, "2026-12-28", "2026-12-25")).toBe(false);
    expect(magVullen(g, "2026-12-28", "2027-01-01")).toBe(true);
  });
  it("zegt meteen dat het op is als je week voorbij is", () => {
    expect(wekenOp(g, "2026-12-21", "2026-12-25")).toBe(false);
    expect(wekenOp(g, "2026-12-28", "2026-12-29")).toBe(true);
    expect(wekenOp(g, "2026-12-28", "2027-01-02")).toBe(false);
    expect(wekenOp(null, "2026-12-28", "2026-12-29")).toBe(false);
  });
  it("kan tegen kapotte opslag", () => {
    for (const r of [null, "", "{", "3", '{"maand":"x","maandag":"y"}']) expect(leesGevuld(r)).toBeNull();
    expect(leesGevuld(JSON.stringify(g))).toEqual(g);
  });
});

it("telt alleen recepten uit een video mee", () => {
  expect(videosOp([])).toBe(false);
  expect(videosOp(["https://www.allerhande.nl/recept/1", ""])).toBe(false);
  expect(videosOp(["https://www.tiktok.com/@kok/video/123"])).toBe(true);
  expect(videosOp(["https://www.instagram.com/reel/abc/"])).toBe(true);
});
