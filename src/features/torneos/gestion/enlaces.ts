import { TorneoDTO } from "../types";

/** Dirección pública del torneo; uno que no es público solo se abre con su código */
export const enlaceTorneo = (torneo: Pick<TorneoDTO, "id" | "visibilidad" | "tokenSeguimiento">) =>
  `${window.location.origin}/torneo/${torneo.id}${torneo.visibilidad !== "publico" && torneo.tokenSeguimiento ? `?t=${encodeURIComponent(torneo.tokenSeguimiento)}` : ""}`;

/** La que lleva el QR de inscripción: abre el torneo y deja apuntarse sin escribir nada */
export const enlaceInscripcion = (torneo: Pick<TorneoDTO, "id" | "visibilidad" | "tokenSeguimiento">, codigo: string) => {
  const base = enlaceTorneo(torneo);
  return `${base}${base.includes("?") ? "&" : "?"}i=${encodeURIComponent(codigo)}`;
};
