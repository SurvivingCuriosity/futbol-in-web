import { pedir } from "@/src/features/torneos/hooks/useTorneo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { UserDTO } from "futbol-in-core/types";

/** Radios que admite la API (RADIOS_ZONA_KM en futbol-in-core) */
export const RADIOS_KM = [5, 15, 30, 50] as const;
export const RADIO_INICIAL_KM = 15;

export type Zona = {
  centro: { lat: number; lng: number };
  radioKm: number;
  /** "Salamanca, Salamanca" o "Tu ubicación" */
  label: string;
  origen: "ubicacion" | "municipio";
};

/** Mis datos tal como los da GET /user/me */
export type Me = { user: UserDTO; imagen: string | null; zona: Zona | null };

/** Lo que se le pide a la API: el centro de un municipio o un punto, y un radio */
export type ZonaElegida =
  | { origen: "municipio"; municipio: string; radioKm: number }
  | { origen: "ubicacion"; lat: number; lng: number; radioKm: number };

export type VistaPrevia = { centro: Zona["centro"]; label: string; radioKm: number; numFutbolines: number };

export const useMe = (token?: string | null) =>
  useQuery({
    queryKey: ["me"],
    queryFn: () => pedir<Me>("/user/me", { token }),
    enabled: !!token,
    staleTime: 5 * 60_000,
  });

/** Círculo y número de futbolines de una zona sin guardarla */
export const useVistaPreviaZona = (zona: ZonaElegida | null, token?: string | null) =>
  useQuery({
    queryKey: ["zona-preview", zona],
    queryFn: () =>
      pedir<VistaPrevia>(`/zona/preview?${new URLSearchParams(Object.entries(zona!).map(([k, v]) => [k, String(v)]))}`, { token }),
    enabled: !!zona && !!token,
    staleTime: 5 * 60_000,
    retry: false,
  });

/** Guarda la zona, o la quita si se pasa null */
export const useGuardarZona = (token?: string | null) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (zona: ZonaElegida | null) =>
      pedir<unknown>("/user/zona", zona ? { token, method: "PUT", body: zona } : { token, method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me"] });
      qc.invalidateQueries({ queryKey: ["torneos-publicos"] });
    },
  });
};
