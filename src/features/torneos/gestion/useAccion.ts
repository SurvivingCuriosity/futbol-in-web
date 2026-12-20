import { useAuth } from "@/src/features/auth/context/AuthContext";
import { queryClient } from "@/src/shared/client/queryClient";
import { QueryKey } from "@tanstack/react-query";
import { useState } from "react";
import { ErrorApi, pedir } from "../hooks/useTorneo";

type Peticion = { method: string; body?: unknown };

/**
 * Cambios sobre un recurso de la API: manda la petición, refresca las consultas
 * que dependen de él y guarda el motivo si la API la rechaza.
 *
 * @param base ruta de la que cuelgan las peticiones, p. ej. `/torneos/123`
 * @param claves consultas que hay que volver a pedir tras cada cambio
 */
export function useCambios(base: string, claves: QueryKey[], errorGenerico: string) {
  const { token } = useAuth();
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  /** Código del rechazo de la API, para quien lo trata de forma distinta a enseñar el texto */
  const [codigo, setCodigo] = useState<string | undefined>();

  /** @returns si salió bien, para que quien llama limpie su formulario o cierre su paso */
  const hacer = async (ruta: string, peticion: Peticion) => {
    setOcupado(true);
    setFallo(null);
    setCodigo(undefined);
    try {
      await pedir(`${base}${ruta}`, { token, ...peticion });
      await Promise.all(claves.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      return true;
    } catch (err) {
      setFallo(err instanceof Error && err.message !== "Error" ? err.message : errorGenerico);
      setCodigo(err instanceof ErrorApi ? err.code : undefined);
      return false;
    } finally {
      setOcupado(false);
    }
  };

  return {
    hacer,
    ocupado,
    fallo,
    codigo,
    limpiarFallo: () => {
      setFallo(null);
      setCodigo(undefined);
    },
  };
}

/** Cambios de quien organiza sobre un torneo */
export const useAccion = (torneoId: string, errorGenerico: string) =>
  useCambios(`/torneos/${torneoId}`, [["torneo", torneoId], ["torneos-mios"]], errorGenerico);
