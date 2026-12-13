"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { Link } from "@/src/i18n/navigation";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMisTorneos, usePermisosTorneos, useTorneosPublicos } from "../hooks/useTorneo";
import { TorneoResumen } from "../types";
import { ListaTorneos } from "./ListaTorneos";

type Props = { mios: TorneoResumen[]; publicos: TorneoResumen[]; puedeCrear?: boolean };

/** Portada de torneos dentro de la app: los míos y los abiertos */
export function MisTorneos({ mios, publicos, puedeCrear = false }: Props) {
  const t = useTranslations("torneos.app");
  const ajenos = publicos.filter((p) => !mios.some((m) => m.id === p.id));
  const titulo = "mb-3 text-lg font-bold";
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-3 md:p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
        {puedeCrear && (
          <Link
            href="/app/torneos/crear"
            className="flex h-11 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus aria-hidden="true" className="size-5" />
            {t("crear")}
          </Link>
        )}
      </header>

      <section aria-labelledby="torneos-tuyos">
        <h2 id="torneos-tuyos" className={titulo}>{t("tuyos")}</h2>
        {mios.length ? (
          <ListaTorneos torneos={mios} base="/app/torneos" terminados />
        ) : (
          <p className="rounded-2xl border border-border bg-card p-6 text-muted-foreground">{t("sinTuyos")}</p>
        )}
      </section>

      <section aria-labelledby="torneos-abiertos">
        <h2 id="torneos-abiertos" className={titulo}>{t("abiertos")}</h2>
        <ListaTorneos torneos={ajenos} base="/app/torneos" />
      </section>
    </div>
  );
}

export function MisTorneosRuta() {
  const t = useTranslations("torneos.app");
  const { token } = useAuth();
  const mios = useMisTorneos(token);
  const publicos = useTorneosPublicos();
  const { data: permisos } = usePermisosTorneos(token);
  if (mios.isLoading || publicos.isLoading || !token) {
    return <p role="status" className="p-8 text-center text-muted-foreground">{t("cargando")}</p>;
  }
  if (!mios.data || !publicos.data) {
    return <EstadoError mensaje={t("error")} onRetry={() => { mios.refetch(); publicos.refetch(); }} />;
  }
  return <MisTorneos mios={mios.data} publicos={publicos.data} puedeCrear={permisos?.crear} />;
}
