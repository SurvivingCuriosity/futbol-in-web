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
  /** Solo con doble eliminación */
  cuadro?: "ganadores" | "perdedores" | "final";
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
  /** pendiente: ha pedido plaza y espera a que quien organiza la acepte */
  estado: "activa" | "retirada" | "pendiente";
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
  /** doble = hace falta perder dos partidos para quedar fuera */
  eliminacion?: "simple" | "doble";
  /** Con grupos y doble eliminación: las no clasificadas entran por el cuadro de perdedores */
  repesca?: boolean;
  grupos: { parejas: string[]; tabla: FilaTabla[] }[];
};

export type TorneoResumen = {
  id: string;
  tipo: "bar" | "grande";
  nombre: string;
  fecha: string;
  /** cancelado: quien lo organizaba ya no tiene cuenta activa; se conserva, pero no se juega */
  estado: "inscripcion" | "en_curso" | "finalizado" | "cancelado";
  /** Sin terminar y sin movimiento desde hace semanas: no se anuncia como torneo en juego */
  abandonado?: boolean;
  /** Solo en "mis torneos": juega en él con una pareja en pie (organizar o arbitrar no cuenta) */
  apuntado?: boolean;
  /** Solo en "mis torneos": el torneo sigue en juego pero a su pareja ya no le queda nada por jugar */
  eliminado?: boolean;
  /** privado = solo con el enlace; participantes = solo quien juega u organiza */
  visibilidad: "publico" | "privado" | "participantes";
  /** Foto de portada, si quien organiza ha subido una */
  cartelUrl?: string | null;
  spot: { id: string; nombre?: string; ciudad?: string } | null;
  /** Dónde se juega cuando no es un bar de la app */
  lugar?: { nombre: string; direccion?: string; lat?: number; lng?: number; googlePlaceId?: string } | null;
};

/**
 * Cómo se apuntan los jugadores: qr = escaneando el QR; contrasena = escribiéndola; libre = sin clave;
 * aprobacion = piden plaza y quien organiza acepta; manual = solo apunta quien organiza.
 */
export type ModoInscripcion = "qr" | "contrasena" | "libre" | "aprobacion" | "manual";

export type TorneoDTO = TorneoResumen & {
  /** Visto con el enlace un torneo solo para participantes, sin participar: llega sin parejas ni partidos */
  restringido?: boolean;
  inscripcionAbierta: boolean;
  /** Pueden ser varias a la vez; `libre` y `manual` van solas */
  modosInscripcion: ModoInscripcion[];
  /** Lo que lleva el QR para apuntarse; solo lo recibe quien organiza, y solo si se apunta con QR */
  codigoInscripcion?: string;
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
  | (AvisoPartido & { tipo: "te_toca"; mesa: number | null; formato: Formato; /** Es el partido que decide el torneo */ final?: boolean })
  /** `juegos` llega con mis goles en `a` */
  | (AvisoPartido & { tipo: "confirmar"; juegos: Juego[]; confirmarAntesDe: string | null })
  | (AvisoPartido & { tipo: "espera"; motivo: "confirmacion" | "disputa" | "mesa" })
  | (AvisoBase & { tipo: "espera"; motivo: "rival"; partidoId: string; entre: [string | null, string | null] })
  | (AvisoBase & { tipo: "espera"; motivo: "grupos" });
