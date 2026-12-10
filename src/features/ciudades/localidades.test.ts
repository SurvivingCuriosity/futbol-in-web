import { describe, expect, it } from "vitest";
import { SpotDTO } from "futbol-in-core/types";
import { buildLocalidades, findLocalidad, parseCiudad, slugify } from "./localidades";

const spot = (ciudad: string, coordinates: [number, number] = [0, 0]) => ({ ciudad, coordinates }) as SpotDTO;

describe("localidades", () => {
  it("slugify quita acentos y espacios", () => {
    expect(slugify("A Coruña")).toBe("a-coruna");
    expect(slugify("Santa Cruz de Tenerife")).toBe("santa-cruz-de-tenerife");
  });

  it("parseCiudad recoloca el artículo y unifica La Coruña", () => {
    expect(parseCiudad("Ejido, El, Almería")).toEqual({ municipio: "El Ejido", provincia: "Almería" });
    expect(parseCiudad("La Coruña, La Coruña")).toEqual({ municipio: "A Coruña", provincia: "A Coruña" });
  });

  it("agrupa por provincia y municipio sin duplicar slugs", () => {
    const ls = buildLocalidades([
      spot("Salamanca, Salamanca", [-5, 40]),
      spot("Ciudad Rodrigo, Salamanca", [-7, 42]),
      spot("Noia, A Coruña"),
      spot("Ordes, La Coruña"),
    ]);
    expect(ls.map((l) => l.slug).sort()).toEqual(["a-coruna", "ciudad-rodrigo", "noia", "ordes", "salamanca"]);
    const sal = findLocalidad(ls, "Salamanca")!;
    expect(sal.tipo).toBe("provincia");
    expect(sal.futbolines).toHaveLength(2);
    expect(sal.coords).toEqual([-6, 41]);
    expect(findLocalidad(ls, "A Coruña")!.futbolines).toHaveLength(2);
    expect(findLocalidad(ls, "La Coruña")!.slug).toBe("a-coruna");
    expect(findLocalidad(ls, "atlantida")).toBeUndefined();
  });
});
