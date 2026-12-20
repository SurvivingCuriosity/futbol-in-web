import { API_URL } from "@/src/config";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { TorneoDTO, TorneoResumen } from "../types";

/** Error de la API con su código estable, para reaccionar sin depender del texto */
export class ErrorApi extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

type Opciones = { token?: string | null; method?: string; body?: unknown };

export const pedir = async <T>(ruta: string, { token, method = "GET", body }: Opciones = {}) => {
  const res = await fetch(`${API_URL}${ruta}`, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new ErrorApi(json?.message ?? "Error", res.status, json?.error?.code);
  return json.data as T;
};

/** Sube el cartel del torneo. Es un fichero, así que no va por `pedir`, que manda JSON */
export const subirCartel = async (id: string, fichero: File, token?: string | null) => {
  const cuerpo = new FormData();
  cuerpo.append("file", fichero);
  const res = await fetch(`${API_URL}/torneos/${id}/cartel`, { method: "PUT", body: cuerpo, headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.message);
};

/** Cada cuántos milisegundos se pregunta si el torneo ha cambiado */
const INTERVALO_MS = 5000;

/**
 * Torneo completo, actualizado solo: cada pocos segundos se consulta su número
 * de versión (una respuesta mínima) y solo si ha cambiado se vuelve a pedir entero.
 *
 * @param enlace código del enlace o QR de seguimiento, para torneos privados
 */
export function useTorneo(id: string, token?: string | null, enlace?: string) {
  const qc = useQueryClient();
  const sufijo = enlace ? `?t=${encodeURIComponent(enlace)}` : "";

  const torneo = useQuery({
    queryKey: ["torneo", id],
    queryFn: () => pedir<TorneoDTO>(`/torneos/${id}${sufijo}`, { token }),
    enabled: !!id,
    retry: (intentos, err) => !(err instanceof ErrorApi && err.status === 404) && intentos < 2,
  });

  const { data: version } = useQuery({
    queryKey: ["torneo-version", id],
    queryFn: () => pedir<{ version: number }>(`/torneos/${id}/version${sufijo}`, { token }),
    enabled: !!torneo.data && torneo.data.estado !== "finalizado",
    refetchInterval: INTERVALO_MS,
  });

  const actual = torneo.data?.version;
  useEffect(() => {
    if (version && actual !== undefined && version.version !== actual) {
      qc.invalidateQueries({ queryKey: ["torneo", id] });
    }
  }, [version, actual, id, qc]);

  return torneo;
}

/** Torneos que organizo o en los que juego */
export const useMisTorneos = (token?: string | null) =>
  useQuery({
    queryKey: ["torneos-mios"],
    queryFn: () => pedir<TorneoResumen[]>("/torneos/mios", { token }),
    enabled: !!token,
  });

type Filtro = { zona?: { centro: { lat: number; lng: number }; radioKm: number }; q?: string };

/** Torneos públicos sin terminar: todos, los de dentro de una zona, o los que casan con lo buscado */
export const useTorneosPublicos = ({ zona, q }: Filtro = {}) => {
  const filtro = new URLSearchParams({
    ...(zona && { lat: String(zona.centro.lat), lng: String(zona.centro.lng), radioKm: String(zona.radioKm) }),
    ...(q && { q }),
  }).toString();
  return useQuery({
    queryKey: ["torneos-publicos", filtro],
    queryFn: () => pedir<TorneoResumen[]>(`/torneos${filtro && `?${filtro}`}`),
    // Al cambiar de filtro se queda la lista anterior hasta que llega la nueva
    placeholderData: keepPreviousData,
  });
};

/** Torneos de bar los crea cualquiera; esto dice si la cuenta puede además crear los grandes */
export const usePermisosTorneos = (token?: string | null) =>
  useQuery({
    queryKey: ["torneos-permisos"],
    queryFn: () => pedir<{ grandes: boolean }>("/torneos/permisos", { token }),
    enabled: !!token,
    staleTime: 5 * 60_000,
  });
