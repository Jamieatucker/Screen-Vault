import { describe, expect, it } from "vitest";
import { parseWikiInfobox, pickImdbRating } from "@/lib/wiki";

const wikitext = `
{{Infobox film
| name = Interstellar
| director = [[Christopher Nolan]]
| studio = {{Plainlist|
* [[Legendary Pictures]]<ref name="AFI"/>
* [[Syncopy Inc.|Syncopy]]
}}
| runtime = 169 minutes
}}
`;

describe("movie enrichment parsers", () => {
  it("reads director, studio, and runtime from Wikipedia infobox wikitext", () => {
    expect(parseWikiInfobox(wikitext)).toEqual({
      director: "Christopher Nolan",
      studio: "Legendary Pictures, Syncopy",
      runtimeMinutes: 169,
    });
  });

  it("keeps only IMDb-style /10 ratings from Wikidata claims", () => {
    expect(
      pickImdbRating([
        {
          mainsnak: { datavalue: { value: "74/100" } },
          qualifiers: { P447: [{ datavalue: { value: { id: "Q150248" } } }] },
        },
        {
          mainsnak: { datavalue: { value: "8.7/10" } },
          qualifiers: { P447: [{ datavalue: { value: { id: "Q37312" } } }] },
        },
        {
          mainsnak: { datavalue: { value: "7.1/10" } },
          qualifiers: { P447: [{ datavalue: { value: { id: "Q105584" } } }] },
        },
      ]),
    ).toBe(8.7);
  });
});
