import { SpotDTO } from "futbol-in-core/types";
import { describe, expect, it } from "vitest";
import { buildBares, findBar } from "./bares";

const spot = (o: Partial<SpotDTO>) => ({ ciudad: "Noia, A Coruña", coordinates: [0, 0], ...o }) as SpotDTO;

describe("bares", () => {
  const bares = buildBares([
    spot({ id: "b2", nombre: "BBT", googlePlaceId: "p1", createdAt: "2026-12-08" as unknown as Date }),
    spot({ id: "b1", nombre: "BBT", googlePlaceId: "p1", createdAt: "2026-12-06" as unknown as Date }),
    spot({ id: "c1", nombre: "Pub pakipalla - Salamanca", googlePlaceId: "p2", ciudad: "Salamanca, Salamanca" }),
  ]);

  it("agrupa las mesas del mismo local y usa el id más antiguo", () => {
    expect(bares).toHaveLength(2);
    expect(bares[0].slug).toBe("bbt-noia-b1");
    expect(bares[0].futbolines).toHaveLength(2);
  });

  it("no repite la ciudad en el slug", () => {
    expect(bares[1].slug).toBe("pub-pakipalla-salamanca-c1");
  });

  it("encuentra el bar por slug, por id y por el id de cualquier mesa", () => {
    expect(findBar(bares, "bbt-noia-b1")?.id).toBe("b1");
    expect(findBar(bares, "b2")?.id).toBe("b1");
    expect(findBar(bares, "nombre-viejo-c1")?.id).toBe("c1");
    expect(findBar(bares, "zzz")).toBeUndefined();
  });
});
