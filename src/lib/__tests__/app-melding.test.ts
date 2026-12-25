import { describe, expect, it } from "vitest";
import { netEmail } from "../app-melding";

describe("netEmail", () => {
  it("haalt spaties en hoofdletters weg", () => expect(netEmail("  Sanne@Voorbeeld.NL ")).toBe("sanne@voorbeeld.nl"));
  it.each(["", "sanne", "sanne@", "sanne@voorbeeld", "sanne@voorbeeld.", "san ne@voorbeeld.nl", "a@b@c.nl", null, `${"a".repeat(250)}@b.nl`])("weigert %s", (x) => expect(netEmail(x)).toBeNull());
});
