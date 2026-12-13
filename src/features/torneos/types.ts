// Copia de lo que devuelve la API (GET /torneos/:id). Cuando futbol-in-core
// publique estos tipos, este fichero se sustituye por esa importación.

export type EstadoPartido =
  | "pendiente"
  | "llamado"
  | "en_juego"
  | "enviado"
  | "disputa"
  | "finalizado";

export type Juego = { a: number; b: number };
export type Formato = { golesPorJuego: number; mejorDe: 1 | 3 | 5 };
type Destino = { partido: string; lado: "A" | "B" };

export type PartidoDTO = {
  id: string;
  clave: string;
  categoriaId: string;
  fase: "grupos" | "cuadro";
  grupo?: number;
  ronda: number;
  posicion: number;
  parejaA: string | null;
  parejaB: string | null;
  siguienteGanador?: Destino;
  siguientePerdedor?: Destino;
  estado: EstadoPartido;
  juegos: Juego[];
  ganador: string | null;
  /** Cuándo terminó; las exenciones están finalizadas pero no lo llevan */
  terminadoEn?: string;
  /** Lo que hay que ganar en este partido; cambia en semifinales y final si se configuró */
  formato?: Formato;
  mesa: number | null;
  enviadoPor: string | null;
  confirmarAntesDe: string | null;
  llamadoEn: string | null;
};

export type ParejaDTO = {
  id: string;
  categoriaId: string;
  equipoId: string | null;
  nombre: string;
  color: string | null;
  fotoUrl: string | null;
  jugadores: { userId: string | null; nombre: string }[];
  cabezaDeSerie: number | null;
  estado: "activa" | "retirada";
  puestoFinal: number | null;
  pagado?: boolean;
};

export type FilaTabla = {
  pareja: string;
  jugados: number;
  ganados: number;
  perdidos: number;
  golesFavor: number;
  golesContra: number;
};

export type CategoriaDTO = {
  id: string;
  nombre: string;
  formato: "eliminatoria" | "grupos_eliminatoria";
  fase: "inscripcion" | "grupos" | "cuadro" | "finalizada";
  numGrupos: number | null;
  pasan: number | "todas" | null;
  /** Parejas previstas cuando el número está cerrado */
  plazas?: number | null;
  formatoGrupos: Formato | null;
  formatoCuadro: Formato;
  /** Solo si semifinales (y tercer puesto) o final se juegan distinto al resto del cuadro */
  formatoSemifinal?: Formato | null;
  formatoFinal?: Formato | null;
  tercerPuesto: boolean;
  grupos: { parejas: string[]; tabla: FilaTabla[] }[];
};

export type TorneoResumen = {
  id: string;
  tipo: "bar" | "grande";
  nombre: string;
  fecha: string;
  estado: "inscripcion" | "en_curso" | "finalizado";
  visibilidad: "publico" | "privado";
  /** Foto de portada, si quien organiza ha subido una */
  cartelUrl?: string | null;
  spot: { id: string; nombre?: string; ciudad?: string } | null;
  /** Dónde se juega cuando no es un bar de la app */
  lugar?: { nombre: string; direccion?: string; lat?: number; lng?: number; googlePlaceId?: string } | null;
};

export type TorneoDTO = TorneoResumen & {
  inscripcionAbierta: boolean;
  modoInscripcion: "contrasena" | "manual";
  pausado: boolean;
  version: number;
  mesas: { numero: number }[];
  categorias: CategoriaDTO[];
  parejas: ParejaDTO[];
  partidos: PartidoDTO[];
  miRol: "creador" | "organizador" | "arbitro" | null;
  miParejaId: string | null;
  /** Lo que le toca hacer a quien mira, si juega el torneo */
  misAvisos?: AvisoDTO[];
  tokenSeguimiento?: string;
  /** Solo para quien gestiona el torneo */
  colaboradores?: { userId: string; nombre: string; rol: "organizador" | "arbitro" }[];
};

type AvisoBase = { torneoId: string; torneo: string };
type AvisoPartido = AvisoBase & { partidoId: string; rival: string };
/** Lo siguiente que le toca a un jugador en un torneo en curso (GET /torneos/avisos) */
export type AvisoDTO =
  | (AvisoPartido & { tipo: "te_toca"; mesa: number | null; formato: Formato })
  /** `juegos` llega con mis goles en `a` */
  | (AvisoPartido & { tipo: "confirmar"; juegos: Juego[]; confirmarAntesDe: string | null })
  | (AvisoPartido & { tipo: "espera"; motivo: "confirmacion" | "disputa" | "mesa" })
  | (AvisoBase & { tipo: "espera"; motivo: "rival"; partidoId: string; entre: [string | null, string | null] })
  | (AvisoBase & { tipo: "espera"; motivo: "grupos" });
