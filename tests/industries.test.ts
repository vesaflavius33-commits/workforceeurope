import { describe, expect, it } from "vitest";
import { industriesInAlphabeticalOrder } from "../app/industries";

describe("industry picker ordering", () => {
  it("sorts branches and subcategories alphabetically in the active language", () => {
    for (const language of ["ro", "en", "it", "de"] as const) {
      const collator = new Intl.Collator(language, { sensitivity: "base" });
      const groups = industriesInAlphabeticalOrder(language);
      const namedGroups = groups.filter(({ group }) => group[language]).map(({ group }) => group[language]);

      expect(namedGroups).toEqual([...namedGroups].sort(collator.compare));

      for (const { group, items } of groups) {
        const names = items.map(({ names: itemNames }) => itemNames[language]);
        expect(names).toEqual([...names].sort(collator.compare));
        if (!group[language]) expect(items.map(({ id }) => id)).toEqual(["alt"]);
      }
    }
  });
});
