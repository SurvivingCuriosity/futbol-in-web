"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { Link } from "@/src/i18n/navigation";
import { MapPin, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useMe, Zona } from "@/src/features/zona/hooks";
import { useMisTorneos } from "../hooks/useTorneo";
import { TorneoResumen } from "../types";
import { ListaTorneos } from "./ListaTorneos";
import { TorneosAbiertos } from "./TorneosAbiertos";

type Props = { mios: TorneoResumen[]; zona?: Zona | null };

/** Portada de torneos dentro de la app: los míos y los abiertos (los de mi zona, si la tengo) */
export function MisTorneos({ mios, zona }: Props) {
  const t = useTranslations("torneos.app");
  const titulo = "mb-3 text-lg font-bold";
  // Con zona la lista empieza siendo la de cerca; deja de serlo al pasar a toda España o al buscar
  const [cerca, setCerca] = useState(!!zona);
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-3 md:p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
        <Link
          href="/app/torneos/crear"
          className="flex h-11 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-accent-foreground hover:bg-accent/90"
        >
          <Plus aria-hidden="true" className="size-5" />
          {t("crear")}
        </Link>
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
        <h2 id="torneos-abiertos" className={titulo}>{t(cerca ? "abiertosCerca" : "abiertos")}</h2>
        {/* null = sabemos que no la ha puesto; sin dato (undefined) no se le pide nada */}
        {zona === null && (
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-accent bg-black p-4 md:flex-row md:items-center md:justify-between md:p-5">
            <div className="flex items-start gap-3">
              <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="font-semibold text-white">{t("sinZonaTitulo")}</p>
                <p className="text-sm text-neutral-400">{t("sinZonaTexto")}</p>
              </div>
            </div>
            <Link
              href="/app/perfil/zona"
              className="flex h-11 shrink-0 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90"
            >
              {t("sinZonaBoton")}
            </Link>
          </div>
        )}
        <TorneosAbiertos base="/app/torneos" zona={zona} ocultar={mios.map((m) => m.id)} onCerca={setCerca} />
      </section>
    </div>
  );
}

export function MisTorneosRuta() {
  const t = useTranslations("torneos.app");
  const { token } = useAuth();
  const mios = useMisTorneos(token);
  const me = useMe(token);
  if (mios.isLoading || me.isLoading || !token) {
    return <p role="status" className="p-8 text-center text-muted-foreground">{t("cargando")}</p>;
  }
  if (!mios.data) return <EstadoError mensaje={t("error")} onRetry={() => mios.refetch()} />;
  // Si no llegan mis datos se enseñan todos los torneos: la zona solo afina la lista
  return <MisTorneos mios={mios.data} zona={me.data ? (me.data.zona ?? null) : undefined} />;
}
