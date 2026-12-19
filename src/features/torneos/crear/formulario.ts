import { CategoriaDTO, Formato, ModoInscripcion, TorneoDTO } from "../types";

/** Dónde se juega: un bar que ya está en la app, u otro sitio escrito a mano (con dirección si se busca) */
export type Sitio =
  | { tipo: "bar"; id: string; nombre: string; ciudad?: string }
  | { tipo: "otro"; nombre: string; direccion?: string; lat?: number; lng?: number; googlePlaceId?: string }
  | null;

/** Lo que hay que ganar en una ronda del cuadro */
export type Ronda = { goles: number; mejorDe: Formato["mejorDe"] };

/** Lo que la persona va rellenando al crear un torneo */
export type Borrador = {
  tipo: "bar" | "grande";
  nombre: string;
  /** Día en formato AAAA-MM-DD, como lo da el campo de fecha */
  fecha: string;
  sitio: Sitio;
  /** El número de parejas está cerrado: se sabe ya y no entra ninguna más */
  parejasSabidas: boolean;
  parejas: number;
  formato: "eliminatoria" | "grupos_eliminatoria";
  /** Solo cuentan con las parejas sabidas; si no, se deciden al empezar el torneo */
  numGrupos: number;
  pasan: number | "todas";
  /** Goles por juego, igual en grupos y cuadro */
  goles: number;
  /** Goles para ganar en los partidos de grupo; los del cuadro van en `goles` */
  golesGrupos: number;
  /** A cuántos juegos van los partidos de grupo */
  mejorDeGrupos: Formato["mejorDe"];
  /** Semifinales y final se juegan distinto al resto del cuadro */
  semifinalPropia: boolean;
  finalPropia: boolean;
  semifinal: Ronda;
  final: Ronda;
  /** A cuántos juegos van los partidos del cuadro */
  mejorDe: Formato["mejorDe"];
  tercerPuesto: boolean;
  /** doble = hace falta perder dos partidos para quedar fuera */
  eliminacion: "simple" | "doble";
  /** Con grupos y doble KO: las que no se clasifican bajan al cuadro de perdedores */
  repesca: boolean;
  numMesas: number;
  /** Formas de apuntarse, en el orden de `MODOS`; `libre` y `manual` van solas */
  modos: ModoInscripcion[];
  password: string;
  visibilidad: "publico" | "privado" | "participantes";
};

export const BORRADOR_INICIAL: Borrador = {
  tipo: "bar",
  nombre: "",
  fecha: "",
  sitio: null,
  parejasSabidas: false,
  parejas: 16,
  formato: "eliminatoria",
  numGrupos: 4,
  pasan: 2,
  goles: 7,
  golesGrupos: 5,
  mejorDeGrupos: 1,
  semifinalPropia: false,
  finalPropia: false,
  semifinal: { goles: 7, mejorDe: 1 },
  final: { goles: 7, mejorDe: 1 },
  mejorDe: 1,
  tercerPuesto: false,
  eliminacion: "simple",
  repesca: false,
  numMesas: 1,
  modos: ["qr"],
  password: "",
  visibilidad: "publico",
};

/** Límites que aplica la API (config/torneos.ts y sus esquemas); los futbolines no dependen del tipo de torneo */
export const LIMITES = { MESAS: 100, PAREJAS_BAR: 32, PAREJAS: 256, GOLES: 20 };

/** Grupos que las parejas llenan: cada uno necesita al menos 2 */
export const maxGrupos = (parejas: number) => Math.max(1, Math.floor(parejas / 2));

/**
 * Con las parejas sabidas, recorta lo que ya no cabe tras un cambio: no más
 * grupos de los que se llenan, ni que pasen más de las que tiene el más pequeño
 * (salvo que pasen todas).
 */
export const ajustar = (b: Borrador): Borrador => ({
  ...b,
  ...(b.parejasSabidas && ajustarGrupos(b.parejas, b)),
  modos: modosValidos(b.visibilidad, b.modos),
});

/** El orden en que se ofrecen y se guardan las formas de apuntarse */
export const MODOS: ModoInscripcion[] = ["qr", "contrasena", "libre", "aprobacion", "manual"];
/** Abierto a todos o cerrado a quien organiza: no se combinan con nada */
const SOLAS: ModoInscripcion[] = ["libre", "manual"];

/** Marca o desmarca una forma de apuntarse. Sin ninguna, solo apunta quien organiza. */
export const alternarModo = (modos: ModoInscripcion[], modo: ModoInscripcion): ModoInscripcion[] => {
  // Apagar "libre" deja todo apagado: solo apunta quien organiza
  if (SOLAS.includes(modo)) return modo === "libre" && modos.includes("libre") ? ["manual"] : [modo];
  const resto = modos.filter((m) => !SOLAS.includes(m));
  const nuevos = resto.includes(modo) ? resto.filter((m) => m !== modo) : [...resto, modo];
  return nuevos.length ? MODOS.filter((m) => nuevos.includes(m)) : ["manual"];
};

/** Las que valen con esa visibilidad; si no queda ninguna, el QR, que vale siempre */
const modosValidos = (visibilidad: TorneoDTO["visibilidad"], modos: ModoInscripcion[]): ModoInscripcion[] => {
  const validos = modos.filter((m) => modoValido(visibilidad, m));
  return validos.length ? validos : ["qr"];
};

/** Un torneo que solo ven sus participantes no se puede abrir para apuntarse desde fuera: QR o a mano */
export const modoValido = (visibilidad: TorneoDTO["visibilidad"], modo: ModoInscripcion) =>
  visibilidad !== "participantes" || modo === "qr" || modo === "manual";

/** Lo mismo que `ajustar`, para cualquier reparto: grupos y cuántas pasan que caben en esas parejas */
export const ajustarGrupos = (parejas: number, g: Pick<Borrador, "numGrupos" | "pasan">) => {
  const numGrupos = Math.min(g.numGrupos, maxGrupos(parejas));
  // Los grupos se llevan como mucho una pareja de diferencia
  const grande = Math.ceil(parejas / numGrupos);
  const pequeno = Math.floor(parejas / numGrupos);
  // Un número que ya cubre al grupo más grande es lo mismo que "todas"
  const pasan = g.pasan === "todas" || g.pasan >= grande ? ("todas" as const) : Math.min(g.pasan, pequeno);
  return { numGrupos, pasan };
};

export type Campo = "nombre" | "fecha" | "sitio" | "password";

/** Lo que falta o está mal, por campo. Vacío si se puede crear. */
export const errores = (b: Borrador): Partial<Record<Campo, "corto" | "falta">> => ({
  ...(b.nombre.trim().length < 3 && { nombre: "corto" as const }),
  ...(!b.fecha && { fecha: "falta" as const }),
  // El sitio sitúa el torneo en el mapa: un bar de la app, u otro sitio con nombre y dirección buscada
  ...(!(b.sitio?.tipo === "bar" || (b.sitio && b.sitio.nombre.trim().length >= 2 && b.sitio.lat !== undefined && b.sitio.lng !== undefined)) && {
    sitio: "falta" as const,
  }),
  ...(b.modos.includes("contrasena") && b.password.length < 4 && { password: "corto" as const }),
});

/** El formato de la categoría tal como lo espera la API, al crear el torneo y al cambiarlo después */
export const categoriaDe = (b: Borrador) => {
  const formato = (r: Ronda) => ({ golesPorJuego: r.goles, mejorDe: r.mejorDe });
  const cuadro = {
    formatoCuadro: formato(b),
    ...(b.semifinalPropia && { formatoSemifinal: formato(b.semifinal) }),
    ...(b.finalPropia && { formatoFinal: formato(b.final) }),
    ...(b.parejasSabidas && { plazas: b.parejas }),
    // Con doble KO el tercero sale del cuadro de perdedores
    tercerPuesto: b.tercerPuesto && b.eliminacion === "simple",
    ...(b.eliminacion === "doble" && { eliminacion: b.eliminacion }),
    ...(b.eliminacion === "doble" && b.formato === "grupos_eliminatoria" && b.repesca && { repesca: true }),
  };
  return b.formato === "eliminatoria"
    ? { formato: b.formato, ...cuadro }
    : {
        formato: b.formato,
        // Sin saber cuántas parejas habrá, grupos y cuántas pasan se deciden al empezar
        ...(b.parejasSabidas && { numGrupos: b.numGrupos, pasan: b.pasan }),
        formatoGrupos: { golesPorJuego: b.golesGrupos, mejorDe: b.mejorDeGrupos },
        ...cuadro,
      };
};

/** Lo contrario de `categoriaDe`: los campos de formato del borrador a partir de una categoría guardada */
export const borradorDeCategoria = (c: Omit<CategoriaDTO, "id" | "nombre" | "fase" | "grupos">): Partial<Borrador> => {
  const ronda = (f: Formato): Ronda => ({ goles: f.golesPorJuego, mejorDe: f.mejorDe });
  const cuadro = ronda(c.formatoCuadro);
  return {
    formato: c.formato,
    parejasSabidas: !!c.plazas,
    ...(c.plazas && { parejas: c.plazas }),
    ...(c.numGrupos && { numGrupos: c.numGrupos }),
    ...(c.pasan && { pasan: c.pasan }),
    goles: cuadro.goles,
    mejorDe: cuadro.mejorDe,
    ...(c.formatoGrupos && { golesGrupos: c.formatoGrupos.golesPorJuego, mejorDeGrupos: c.formatoGrupos.mejorDe }),
    semifinalPropia: !!c.formatoSemifinal,
    finalPropia: !!c.formatoFinal,
    semifinal: ronda(c.formatoSemifinal ?? c.formatoCuadro),
    final: ronda(c.formatoFinal ?? c.formatoCuadro),
    tercerPuesto: c.tercerPuesto,
    eliminacion: c.eliminacion ?? "simple",
    repesca: !!c.repesca,
  };
};

/** El borrador tal como lo espera POST /torneos */
export const aCuerpo = (b: Borrador) => {
  const { sitio } = b;
  return {
    tipo: b.tipo,
    nombre: b.nombre.trim(),
    // Mediodía UTC: el día es el mismo en cualquier huso de España
    fecha: `${b.fecha}T12:00:00.000Z`,
    ...(sitio?.tipo === "bar" && { spotId: sitio.id }),
    ...(sitio?.tipo === "otro" &&
      sitio.nombre.trim() && {
        lugar: {
          nombre: sitio.nombre.trim(),
          ...(sitio.direccion && { direccion: sitio.direccion }),
          ...(sitio.lat !== undefined && sitio.lng !== undefined && { lat: sitio.lat, lng: sitio.lng }),
          ...(sitio.googlePlaceId && { googlePlaceId: sitio.googlePlaceId }),
        },
      }),
    visibilidad: b.visibilidad,
    inscripcion: { modos: b.modos, ...(b.modos.includes("contrasena") && { password: b.password }) },
    numMesas: b.numMesas,
    categoria: categoriaDe(b),
  };
};

/** Cómo quedaría el torneo con ese número de parejas, para enseñarlo antes de crearlo */
export const prever = (
  b: Pick<Borrador, "formato" | "pasan" | "tercerPuesto"> & Partial<Pick<Borrador, "eliminacion" | "repesca">>,
  parejas: number,
  numGrupos: number
) => {
  // Doble KO: todas pierden dos veces menos las dos finalistas; las de repesca, una
  // El tercer puesto solo se juega con cuatro o más parejas en el cuadro, como en el motor
  const partidosCuadro = (n: number, repesca = 0) =>
    b.eliminacion === "doble"
      ? Math.max(2 * n - 2, 0) + repesca
      : Math.max(n - 1, 0) + (b.tercerPuesto && n >= 4 ? 1 : 0);
  if (b.formato === "eliminatoria") {
    return { grupos: null, cuadro: parejas, partidosGrupos: 0, partidosCuadro: partidosCuadro(parejas) };
  }
  // Mismo reparto que el motor: los grupos se llenan de uno en uno
  const tamanos = Array.from({ length: numGrupos }, (_, i) => Math.floor(parejas / numGrupos) + (i < parejas % numGrupos ? 1 : 0));
  const cuadro = tamanos.reduce((n, t) => n + (b.pasan === "todas" ? t : Math.min(t, b.pasan)), 0);
  return {
    grupos: {
      cuantos: numGrupos,
      tamano: Math.max(...tamanos),
      tamanoMin: Math.min(...tamanos),
      /** Cuántos grupos tienen el tamaño mayor cuando el reparto no es exacto */
      grandes: parejas % numGrupos,
    },
    cuadro,
    partidosGrupos: tamanos.reduce((n, t) => n + (t * (t - 1)) / 2, 0),
    partidosCuadro: partidosCuadro(cuadro, b.repesca ? parejas - cuadro : 0),
  };
};
