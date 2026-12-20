/** Paleta fija de la API (config/torneos.ts): colores que se leen bien en el cuadro */
export const COLORES_EQUIPO = ["#E5484D", "#F76B15", "#FFC53D", "#30A46C", "#12A594", "#3E63DD", "#8E4EC6", "#E93D82"] as const;
export type ColorEquipo = (typeof COLORES_EQUIPO)[number];

export type EquipoDTO = {
  id: string;
  nombre: string;
  color: string;
  fotoUrl: string | null;
  estado: "pendiente" | "activo";
  /** Primero quien lo creó; el segundo falta mientras nadie haya sido invitado */
  jugadores: { userId: string | null; nombre: string; imagen: string | null }[];
  soyCreador: boolean;
  /** Me han invitado y tengo que aceptar o rechazar */
  pendienteDeMi: boolean;
  /** Código del enlace o QR de unión; solo lo recibe quien creó el equipo, mientras falta el compañero o no tiene cuenta */
  tokenUnion?: string;
};

export type InvitacionDTO = {
  nombre: string;
  color: string;
  fotoUrl: string | null;
  creador: { nombre: string; imagen: string | null };
  /** Nombre del compañero sin cuenta cuya plaza ocupa quien se une; sin él, es una invitación corriente */
  plaza: string | null;
};
