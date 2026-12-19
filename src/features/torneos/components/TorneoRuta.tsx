"use client";

import { EstadoError } from "@/src/shared/components/EstadoError";
import { PantallaCarga } from "@/src/shared/components/PantallaCarga";
import { useTranslations } from "next-intl";
import { ErrorApi, useTorneo } from "../hooks/useTorneo";
import { TorneoVista } from "./TorneoVista";

/** Carga un torneo y lo muestra; lo usan la ruta de la app y la pública */
export function TorneoRuta({ id, token, enlace, partido, plaza, codigo }: { id: string; token?: string | null; enlace?: string; partido?: string; plaza?: string; codigo?: string }) {
  const t = useTranslations("torneos");
  const { data, isLoading, error, refetch } = useTorneo(id, token, enlace);

  if (isLoading) return <PantallaCarga />;
  if (error || !data) {
    const noExiste = error instanceof ErrorApi && error.status === 404;
    return (
      <EstadoError
        mensaje={t(noExiste ? "noEncontrado" : "errorCargar")}
        onRetry={noExiste ? undefined : () => refetch()}
      />
    );
  }
  return <TorneoVista torneo={data} partidoInicial={partido} plazaInicial={plaza} acceso={{ enlace, codigo }} />;
}
