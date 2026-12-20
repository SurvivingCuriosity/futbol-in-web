"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/shared/utils/cn";
import { Camera, MapPin, Plus } from "lucide-react";
import { EscanearQr } from "./EscanearQr";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useMe, Zona } from "@/src/features/zona/hooks";
import { useMisTorneos } from "../hooks/useTorneo";
import { TorneoResumen } from "../types";
import { ListaTorneos } from "./ListaTorneos";
import { TorneosAbiertos } from "./TorneosAbiertos";

type Props = { mios: TorneoResumen[]; zona?: Zona | null };
const PESTANAS = ["abiertos", "mios"] as const;
type Pestana = (typeof PESTANAS)[number];
const CLAVE = "torneos-pestana";

/** Portada de torneos dentro de la app, en dos pestañas: los abiertos (los de mi zona, si la tengo) y los míos */
export function MisTorneos({ mios, zona }: Props) {
  const t = useTranslations("torneos.app");
  // Se recuerda mientras dure la sesión: al volver de un torneo se sigue en la pestaña desde la que se abrió
  const [pestana, setPestana] = useState<Pestana>(() => (typeof window !== "undefined" && sessionStorage.getItem(CLAVE) === "mios" ? "mios" : "abiertos"));
  const [escaneando, setEscaneando] = useState(false);
  const elegir = (p: Pestana) => {
    setPestana(p);
    sessionStorage.setItem(CLAVE, p);
  };
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 p-3 md:p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setEscaneando(true)} aria-label={t("escanear")} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-neutral-700 hover:bg-neutral-900">
            <Camera aria-hidden="true" className="size-5" />
          </button>
          <Link
            href="/app/torneos/crear"
            className="flex h-11 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-accent-foreground hover:bg-accent/90"
          >
            <Plus aria-hidden="true" className="size-5" />
            {t("crear")}
          </Link>
        </div>
        {escaneando && <EscanearQr onCerrar={() => setEscaneando(false)} />}
      </header>

      {/* Dos pantallas en una: lo que hay para apuntarse y lo mío. Las dos siguen montadas para no perder la búsqueda al cambiar */}
      <div role="tablist" aria-label={t("titulo")} className="-mt-3 flex border-b border-neutral-800">
        {PESTANAS.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            id={`torneos-pestana-${p}`}
            aria-selected={pestana === p}
            aria-controls={`torneos-panel-${p}`}
            onClick={() => elegir(p)}
            className={cn(
              "-mb-px h-11 flex-1 cursor-pointer border-b-2 px-3 text-sm font-semibold outline-none focus-visible:bg-neutral-900 md:flex-none md:px-5",
              pestana === p ? "border-accent text-white" : "border-transparent text-neutral-400 hover:text-neutral-200"
            )}
          >
            {t(p)}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="torneos-panel-abiertos" aria-labelledby="torneos-pestana-abiertos" hidden={pestana !== "abiertos"}>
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
        <TorneosAbiertos base="/app/torneos" zona={zona} />
      </div>

      <div role="tabpanel" id="torneos-panel-mios" aria-labelledby="torneos-pestana-mios" hidden={pestana !== "mios"}>
        {mios.length ? (
          <ListaTorneos torneos={mios} base="/app/torneos" terminados />
        ) : (
          <p className="rounded-2xl border border-border bg-card p-6 text-muted-foreground">{t("sinMios")}</p>
        )}
      </div>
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
