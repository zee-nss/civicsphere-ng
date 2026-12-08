import { describe, expect, it } from "vitest";
import { translate } from "@/lib/i18n";

describe("Easy mode wording", () => {
  it("uses a shorter Ask heading", () => {
    expect(translate("en", "askTitle", true)).toBe("Ask about voting");
  });

  it("uses plain wording for saving a report", () => {
    expect(translate("en", "reportTitle", true)).toBe("Tell us what happened");
  });

  it("keeps the standard wording when Easy mode is off", () => {
    expect(translate("en", "askTitle", false)).toBe("Ask a voting question");
  });

  it("uses the reviewed translation in Easy mode for other languages", () => {
    expect(translate("ha", "askTitle", true)).toBe("Yi tambaya game da zaɓe");
  });
});
