import { describe, expect, it } from "vitest";
import { bayesScore, formatRating, replyProblem, reviewProblem, starCounts, starFills } from "../reviews";

describe("reviewProblem", () => {
  it("accepteert 1 tot 5 sterren, met of zonder tekst", () => {
    expect(reviewProblem(1, "")).toBeNull();
    expect(reviewProblem(5, "Heerlijk, met extra spekjes.")).toBeNull();
  });
  it("weigert foute sterren", () => {
    expect(reviewProblem(0, "")).not.toBeNull();
    expect(reviewProblem(6, "")).not.toBeNull();
    expect(reviewProblem(3.5, "")).not.toBeNull();
  });
  it("weigert te lange tekst, links en scheldwoorden", () => {
    expect(reviewProblem(4, "a".repeat(1001))).not.toBeNull();
    expect(reviewProblem(4, "Kijk op www.spam.nl")).not.toBeNull();
    expect(reviewProblem(4, "wat een kut recept")).not.toBeNull();
  });
});

describe("replyProblem", () => {
  it("mag leeg (antwoord weghalen)", () => expect(replyProblem("")).toBeNull());
  it("weigert links", () => expect(replyProblem("zie https://x.nl")).not.toBeNull());
});

describe("starFills", () => {
  it("rondt af op halve sterren", () => {
    expect(starFills(4.3)).toEqual([1, 1, 1, 1, 0.5]);
    expect(starFills(4.2)).toEqual([1, 1, 1, 1, 0]);
    expect(starFills(5)).toEqual([1, 1, 1, 1, 1]);
    expect(starFills(0)).toEqual([0, 0, 0, 0, 0]);
  });
});

describe("formatRating", () => {
  it("gebruikt een komma in het Nederlands", () => {
    expect(formatRating(4.25, "nl")).toBe("4,3");
    expect(formatRating(4, "en")).toBe("4.0");
  });
});

describe("starCounts", () => {
  it("telt per aantal sterren, vijf eerst", () => {
    expect(starCounts([{ stars: 5 }, { stars: 5 }, { stars: 1 }, { stars: 3 }])).toEqual([2, 0, 1, 0, 1]);
  });
});

describe("bayesScore", () => {
  it("geeft zonder reviews het gemiddelde van de site", () => {
    expect(bayesScore([], 4)).toBe(4);
  });
  it("één keer 5 sterren wint niet van veel bijna-perfecte reviews", () => {
    const one = bayesScore([{ stars: 5, made_it: true }], 4);
    const many = bayesScore(Array.from({ length: 20 }, () => ({ stars: 5, made_it: true })).concat([{ stars: 4, made_it: true }]), 4);
    expect(many).toBeGreaterThan(one);
  });
  it("'Ik heb dit gemaakt' telt zwaarder", () => {
    expect(bayesScore([{ stars: 5, made_it: true }], 4)).toBeGreaterThan(bayesScore([{ stars: 5, made_it: false }], 4));
  });
  it("rekent hetzelfde als de database (test-uitkomst 3,8846)", () => {
    const s = bayesScore([{ stars: 5, made_it: true }, { stars: 3, made_it: false }], 3.75);
    expect(s).toBeCloseTo(3.8846, 4);
  });
});
