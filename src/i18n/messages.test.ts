import en from "@/messages/en";
import es from "@/messages/es";
import { expect, it } from "vitest";

const claves = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? claves(v, `${p}${k}.`) : [p + k]));

it("inglés y español tienen exactamente las mismas claves", () => {
  expect(claves(en).sort()).toEqual(claves(es).sort());
});
