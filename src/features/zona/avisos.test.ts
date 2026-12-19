import { avisoPendiente, SILENCIO_MS } from "./avisos";
import { Me } from "./hooks";

const ZONA = { centro: { lat: 40.97, lng: -5.66 }, radioKm: 15, label: "Salamanca, Salamanca", origen: "municipio" as const };
const yo = (extra: { zona?: boolean; imagen?: boolean; posicion?: boolean } = {}) =>
  ({ zona: extra.zona ? ZONA : null, imagen: extra.imagen ? "https://foto" : null, user: { posicion: extra.posicion ? "delantero" : null } }) as unknown as Me;
const AHORA = 1_800_000_000_000;

describe("avisoPendiente", () => {
  it("recuerda un dato cada vez: primero la zona, luego la foto, luego la posición", () => {
    expect(avisoPendiente(yo(), {}, AHORA)?.clave).toBe("zona");
    expect(avisoPendiente(yo({ zona: true }), {}, AHORA)?.clave).toBe("foto");
    expect(avisoPendiente(yo({ zona: true, imagen: true }), {}, AHORA)?.clave).toBe("posicion");
  });

  it("con el perfil completo no hay aviso", () => {
    expect(avisoPendiente(yo({ zona: true, imagen: true, posicion: true }), {}, AHORA)).toBeUndefined();
  });

  it("al cerrar uno sale el siguiente que falte, y cerrados todos no sale ninguno", () => {
    expect(avisoPendiente(yo(), { zona: AHORA }, AHORA)?.clave).toBe("foto");
    expect(avisoPendiente(yo(), { zona: AHORA, foto: AHORA }, AHORA)?.clave).toBe("posicion");
    expect(avisoPendiente(yo(), { zona: AHORA, foto: AHORA, posicion: AHORA }, AHORA)).toBeUndefined();
  });

  it("el que se cerró calla una semana y después vuelve", () => {
    expect(avisoPendiente(yo({ imagen: true, posicion: true }), { zona: AHORA - SILENCIO_MS + 1 }, AHORA)).toBeUndefined();
    expect(avisoPendiente(yo(), { zona: AHORA - SILENCIO_MS, foto: AHORA }, AHORA)?.clave).toBe("zona");
  });

  it("cada aviso lleva a donde se arregla", () => {
    expect(avisoPendiente(yo(), {}, AHORA)?.href).toBe("/app/perfil/zona");
    expect(avisoPendiente(yo({ zona: true }), {}, AHORA)?.href).toBe("/app/perfil/editar");
  });
});
