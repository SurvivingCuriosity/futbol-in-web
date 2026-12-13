import { aCuerpo, ajustar, BORRADOR_INICIAL, errores, prever, borradorDeCategoria, categoriaDe } from "./formulario";

const borrador = (extra = {}) => ({ ...BORRADOR_INICIAL, nombre: "Torneo del Bar Pepe", fecha: "2027-01-10", ...extra });

describe("aCuerpo", () => {
  it("una eliminatoria directa no manda nada de grupos", () => {
    const cuerpo = aCuerpo(borrador({ formato: "eliminatoria", mejorDe: 3, tercerPuesto: true }));
    expect(cuerpo.categoria).toEqual({
      formato: "eliminatoria",
      formatoCuadro: { golesPorJuego: 7, mejorDe: 3 },
      tercerPuesto: true,
    });
  });

  it("sin saber las parejas, con grupos manda solo a qué se juega: grupos y pasan se deciden al empezar", () => {
    const cuerpo = aCuerpo(borrador({ formato: "grupos_eliminatoria", pasan: 2, golesGrupos: 5, goles: 9 }));
    for (const campo of ["numGrupos", "pasan", "plazas"]) expect(cuerpo.categoria).not.toHaveProperty(campo);
    expect(cuerpo.categoria).toMatchObject({
      // Los goles para ganar son propios de cada fase
      formatoGrupos: { golesPorJuego: 5, mejorDe: 1 },
      formatoCuadro: { golesPorJuego: 9, mejorDe: 1 },
    });
  });

  it("la contraseña solo viaja si la gente se apunta con ella", () => {
    expect(aCuerpo(borrador({ modo: "contrasena", password: "futbolin" })).inscripcion).toEqual({ modo: "contrasena", password: "futbolin" });
    expect(aCuerpo(borrador({ modo: "manual", password: "futbolin" })).inscripcion).toEqual({ modo: "manual" });
  });

  it("el día elegido se manda como mediodía en España, para que no baile de fecha", () => {
    expect(new Date(aCuerpo(borrador()).fecha).toISOString().slice(0, 10)).toBe("2027-01-10");
  });
});

describe("aCuerpo: dónde se juega y partidos de grupo", () => {
  it("en un bar de la app manda su identificador", () => {
    const cuerpo = aCuerpo(borrador({ sitio: { tipo: "bar", id: "s1", nombre: "Bar Pepe", ciudad: "Lugo" } }));
    expect(cuerpo.spotId).toBe("s1");
    expect(cuerpo).not.toHaveProperty("lugar");
  });

  it("en otro sitio manda su nombre y, si la hay, la dirección con sus coordenadas", () => {
    const sitio = { tipo: "otro" as const, nombre: " Pabellón Municipal ", direccion: "Rúa 1, Lugo", lat: 43, lng: -7.5, googlePlaceId: "abc" };
    expect(aCuerpo(borrador({ sitio })).lugar).toEqual({ nombre: "Pabellón Municipal", direccion: "Rúa 1, Lugo", lat: 43, lng: -7.5, googlePlaceId: "abc" });
    expect(aCuerpo(borrador({ sitio: { tipo: "otro", nombre: "Mi local" } })).lugar).toEqual({ nombre: "Mi local" });
  });

  it("sin sitio elegido no manda ninguno de los dos", () => {
    const cuerpo = aCuerpo(borrador({ sitio: { tipo: "otro", nombre: "  " } }));
    expect(cuerpo).not.toHaveProperty("spotId");
    expect(cuerpo).not.toHaveProperty("lugar");
  });

  it("los partidos de grupo pueden ir a varios juegos, distinto del cuadro", () => {
    const cuerpo = aCuerpo(borrador({ formato: "grupos_eliminatoria", mejorDeGrupos: 3, mejorDe: 5 }));
    expect(cuerpo.categoria).toMatchObject({
      formatoGrupos: { golesPorJuego: 7, mejorDe: 3 },
      formatoCuadro: { golesPorJuego: 7, mejorDe: 5 },
    });
  });
});

describe("parejas sabidas", () => {
  const sabidas = (cambios = {}) => borrador({ parejasSabidas: true, parejas: 12, formato: "grupos_eliminatoria", numGrupos: 3, pasan: 2, ...cambios });

  it("manda las plazas, los grupos y cuántas pasan", () => {
    expect(aCuerpo(sabidas()).categoria).toMatchObject({ plazas: 12, numGrupos: 3, pasan: 2 });
    expect(aCuerpo(sabidas({ pasan: "todas" })).categoria).toMatchObject({ pasan: "todas" });
  });

  it("en eliminatoria manda solo las plazas", () => {
    const { categoria } = aCuerpo(sabidas({ formato: "eliminatoria" }));
    expect(categoria).toMatchObject({ plazas: 12 });
    expect(categoria).not.toHaveProperty("numGrupos");
  });

  it("ajustar recorta los grupos a los que las parejas llenan, y las que pasan al grupo más pequeño", () => {
    // 5 parejas no dan para 3 grupos de 2
    expect(ajustar(sabidas({ parejas: 5 }))).toMatchObject({ numGrupos: 2, pasan: 2 });
    // 14 parejas en 3 grupos (5, 5 y 4): del pequeño no pueden pasar 5 sin que pasen todas
    expect(ajustar(sabidas({ parejas: 14, pasan: 4 }))).toMatchObject({ numGrupos: 3, pasan: 4 });
  });

  it("ajustar convierte en «todas» el número que ya alcanza al grupo más grande", () => {
    // 12 parejas en 3 grupos de 4
    expect(ajustar(sabidas({ pasan: 4 })).pasan).toBe("todas");
    expect(ajustar(sabidas({ pasan: 3 })).pasan).toBe(3);
    // 6 parejas en 3 grupos de 2: pedir 4 es pedir todas
    expect(ajustar(sabidas({ parejas: 6, pasan: 4 }))).toMatchObject({ numGrupos: 3, pasan: "todas" });
    // 14 en 3 grupos (5, 5 y 4): 5 son todas
    expect(ajustar(sabidas({ parejas: 14, pasan: 5 })).pasan).toBe("todas");
    expect(ajustar(sabidas({ parejas: 6, pasan: "todas" })).pasan).toBe("todas");
  });

  it("ajustar no toca nada si las parejas no se saben", () => {
    const b = borrador({ numGrupos: 9, parejas: 4 });
    expect(ajustar(b)).toEqual(b);
  });

  it("prever con todas pasando: el cuadro es de todas las parejas", () => {
    expect(prever(sabidas({ pasan: "todas" }), 12, 3)).toMatchObject({ cuadro: 12, partidosGrupos: 18, partidosCuadro: 11 });
  });
});

describe("aCuerpo: semifinales y final", () => {
  it("si no se pide, no manda formato propio de semifinales ni de final", () => {
    const { categoria } = aCuerpo(borrador());
    expect(categoria).not.toHaveProperty("formatoSemifinal");
    expect(categoria).not.toHaveProperty("formatoFinal");
  });

  it("con rondas propias manda el de cada una, aparte del general", () => {
    const { categoria } = aCuerpo(
      borrador({ goles: 7, mejorDe: 1, rondasPropias: true, semifinal: { goles: 7, mejorDe: 3 }, final: { goles: 9, mejorDe: 5 } })
    );
    expect(categoria).toMatchObject({
      formatoCuadro: { golesPorJuego: 7, mejorDe: 1 },
      formatoSemifinal: { golesPorJuego: 7, mejorDe: 3 },
      formatoFinal: { golesPorJuego: 9, mejorDe: 5 },
    });
  });

  it("también con fase de grupos", () => {
    const { categoria } = aCuerpo(
      borrador({ formato: "grupos_eliminatoria", rondasPropias: true, semifinal: { goles: 7, mejorDe: 3 }, final: { goles: 9, mejorDe: 3 } })
    );
    expect(categoria).toMatchObject({ formatoFinal: { golesPorJuego: 9, mejorDe: 3 } });
  });
});

describe("errores", () => {
  it("un sitio escrito a mano necesita al menos dos letras", () => {
    expect(errores(borrador({ password: "futbolin", sitio: { tipo: "otro", nombre: "P" } }))).toHaveProperty("sitio");
    expect(errores(borrador({ password: "futbolin", sitio: { tipo: "otro", nombre: "" } }))).not.toHaveProperty("sitio");
  });

  it("un borrador completo no tiene ninguno", () => {
    expect(errores(borrador({ password: "futbolin" }))).toEqual({});
  });

  it("pide nombre de al menos tres letras", () => {
    expect(errores(borrador({ nombre: " a " }))).toHaveProperty("nombre");
  });

  it("pide contraseña de cuatro caracteres solo si se apuntan con contraseña", () => {
    expect(errores(borrador({ modo: "contrasena", password: "abc" }))).toHaveProperty("password");
    expect(errores(borrador({ modo: "manual", password: "" }))).not.toHaveProperty("password");
  });
});

describe("prever", () => {
  it("eliminatoria con 16 parejas: cuadro de 16 y 15 partidos", () => {
    expect(prever(borrador({ formato: "eliminatoria" }), 16, 0)).toEqual({ grupos: null, cuadro: 16, partidosGrupos: 0, partidosCuadro: 15 });
  });

  it("el tercer puesto añade un partido", () => {
    expect(prever(borrador({ formato: "eliminatoria", tercerPuesto: true }), 16, 0).partidosCuadro).toBe(16);
  });

  it("4 grupos de 4 donde pasan 2: 24 partidos de grupo y cuadro de 8", () => {
    expect(prever(borrador({ formato: "grupos_eliminatoria", pasan: 2 }), 16, 4)).toEqual({
      grupos: { cuantos: 4, tamano: 4, tamanoMin: 4, grandes: 0 }, cuadro: 8, partidosGrupos: 24, partidosCuadro: 7,
    });
  });

  it("con grupos desiguales cuenta los partidos de cada uno", () => {
    // 10 parejas en 3 grupos: 4, 3 y 3 → 6 + 3 + 3
    expect(prever(borrador({ formato: "grupos_eliminatoria", pasan: 2 }), 10, 3).partidosGrupos).toBe(12);
  });
});

describe("categoriaDe y borradorDeCategoria: el formato de un torneo ya creado", () => {
  const CATEGORIA = {
    id: "cat", nombre: "General", fase: "inscripcion" as const, grupos: [],
    formato: "grupos_eliminatoria" as const, plazas: 12, numGrupos: 3, pasan: 2 as const,
    formatoGrupos: { golesPorJuego: 5, mejorDe: 1 as const }, formatoCuadro: { golesPorJuego: 7, mejorDe: 3 as const },
    formatoSemifinal: { golesPorJuego: 9, mejorDe: 3 as const }, formatoFinal: { golesPorJuego: 9, mejorDe: 5 as const }, tercerPuesto: true,
  };

  it("lee una categoría con todo configurado", () => {
    expect(borradorDeCategoria(CATEGORIA)).toMatchObject({
      formato: "grupos_eliminatoria", parejasSabidas: true, parejas: 12, numGrupos: 3, pasan: 2,
      golesGrupos: 5, mejorDeGrupos: 1, goles: 7, mejorDe: 3,
      rondasPropias: true, semifinal: { goles: 9, mejorDe: 3 }, final: { goles: 9, mejorDe: 5 }, tercerPuesto: true,
    });
  });

  it("de ida y vuelta da el mismo formato", () => {
    expect(categoriaDe({ ...BORRADOR_INICIAL, ...borradorDeCategoria(CATEGORIA) })).toEqual({
      formato: "grupos_eliminatoria", plazas: 12, numGrupos: 3, pasan: 2,
      formatoGrupos: { golesPorJuego: 5, mejorDe: 1 }, formatoCuadro: { golesPorJuego: 7, mejorDe: 3 },
      formatoSemifinal: { golesPorJuego: 9, mejorDe: 3 }, formatoFinal: { golesPorJuego: 9, mejorDe: 5 }, tercerPuesto: true,
    });
  });

  it("una eliminatoria sin plazas cerradas ni rondas propias", () => {
    const simple = { ...CATEGORIA, formato: "eliminatoria" as const, plazas: null, numGrupos: null, pasan: null, formatoGrupos: null, formatoSemifinal: null, formatoFinal: null, tercerPuesto: false };
    const b = borradorDeCategoria(simple);
    expect(b).toMatchObject({ formato: "eliminatoria", parejasSabidas: false, rondasPropias: false });
    expect(categoriaDe({ ...BORRADOR_INICIAL, ...b })).toEqual({ formato: "eliminatoria", formatoCuadro: { golesPorJuego: 7, mejorDe: 3 }, tercerPuesto: false });
  });

  it("cuando pasan todas", () => {
    expect(borradorDeCategoria({ ...CATEGORIA, pasan: "todas" })).toMatchObject({ pasan: "todas" });
  });
});
