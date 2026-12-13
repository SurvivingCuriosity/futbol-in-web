import { ErrorApi, pedir } from "@/src/features/torneos/hooks/useTorneo";
import { useQuery } from "@tanstack/react-query";
import { EquipoDTO, InvitacionDTO } from "./types";

/** Mis equipos: los activos, los que esperan respuesta y las invitaciones que me han hecho */
export const useMisEquipos = (token?: string | null) =>
  useQuery({
    queryKey: ["equipos"],
    queryFn: () => pedir<EquipoDTO[]>("/equipos", { token }),
    enabled: !!token,
  });

/** De quién es la invitación de un enlace o QR, antes de aceptarla */
export const useInvitacion = (codigo: string, token?: string | null) =>
  useQuery({
    queryKey: ["equipo-invitacion", codigo],
    queryFn: () => pedir<InvitacionDTO>(`/equipos/invitacion/${encodeURIComponent(codigo)}`, { token }),
    enabled: !!token && !!codigo,
    // Un código que no vale no va a empezar a valer por insistir
    retry: (intentos, err) => !(err instanceof ErrorApi && err.status < 500) && intentos < 2,
  });
