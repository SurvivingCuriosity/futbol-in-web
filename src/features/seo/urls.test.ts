import { expect, it } from "vitest";

import { alternatesIdioma, urlIdioma } from "./urls";

it("el español no lleva prefijo y el inglés va en /en", () => {
  expect(urlIdioma("/", "es")).toBe("https://futbolin.app");
  expect(urlIdioma("/", "en")).toBe("https://futbolin.app/en");
  expect(urlIdioma("/marcas/Presas%20Evo", "es")).toBe("https://futbolin.app/marcas/Presas%20Evo");
  expect(alternatesIdioma("/ciudad/madrid", "en")).toEqual({
    canonical: "https://futbolin.app/en/ciudad/madrid",
    languages: {
      es: "https://futbolin.app/ciudad/madrid",
      en: "https://futbolin.app/en/ciudad/madrid",
      "x-default": "https://futbolin.app/ciudad/madrid",
    },
  });
});
