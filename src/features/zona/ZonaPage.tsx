"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useRouter } from "@/src/i18n/navigation";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { SelectorMunicipio } from "@/src/shared/components/SelectorMunicipio/SelectorMunicipio";
import { cn } from "@/src/shared/utils/cn";
import { ArrowLeft, LocateFixed } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Me, RADIO_INICIAL_KM, RADIOS_KM, useGuardarZona, useMe, useVistaPreviaZona, ZonaElegida } from "./hooks";
import { MapaZona } from "./MapaZona";

type Centro = { origen: "municipio"; municipio: string } | { origen: "ubicacion"; lat: number; lng: number };

/** De dónde parte el formulario: la zona guardada o, si no hay, la ciudad del perfil como propuesta */
export const centroInicial = ({ zona, user }: Me): Centro | null =>
  zona
    ? zona.origen === "municipio"
      ? { origen: "municipio", municipio: zona.label }
      : { origen: "ubicacion", ...zona.centro }
    : user.ciudad
      ? { origen: "municipio", municipio: user.ciudad }
      : null;

const boton = "flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 font-semibold disabled:cursor-not-allowed disabled:opacity-50";

export function FormularioZona({ me, token }: { me: Me; token: string }) {
  const t = useTranslations("zona");
  const [centro, setCentro] = useState<Centro | null>(() => centroInicial(me));
  const [radioKm, setRadioKm] = useState<number>(me.zona?.radioKm ?? RADIO_INICIAL_KM);
  const [errorUbicacion, setErrorUbicacion] = useState(false);
  const [localizando, setLocalizando] = useState(false);

  const elegida: ZonaElegida | null = centro && { ...centro, radioKm };
  const vista = useVistaPreviaZona(elegida, token);
  const guardar = useGuardarZona(token);

  const usarUbicacion = () => {
    setErrorUbicacion(false);
    setLocalizando(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCentro({ origen: "ubicacion", lat: coords.latitude, lng: coords.longitude });
        setLocalizando(false);
      },
      () => {
        setErrorUbicacion(true);
        setLocalizando(false);
      },
      { timeout: 10_000 }
    );
  };
  const cambiar = (nuevo: () => void) => {
    guardar.reset();
    nuevo();
  };

  const municipio = centro?.origen === "municipio" ? centro.municipio : "";
  const [pueblo = "", provincia = ""] = municipio.split(", ");

  return (
    <form
      className="flex flex-col gap-6 pb-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (elegida) guardar.mutate(elegida);
      }}
    >
      <header>
        <h1 className="text-2xl font-black md:text-3xl">{t("titulo")}</h1>
        <p className="mt-2 text-neutral-400">{t("explicacion")}</p>
      </header>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-lg font-bold">{t("donde")}</legend>
        <SelectorMunicipio
          value={{ label: pueblo, subLabel: provincia, value: municipio }}
          onSelect={(o) => cambiar(() => setCentro({ origen: "municipio", municipio: String(o.value) }))}
        />
        <button type="button" onClick={() => cambiar(usarUbicacion)} disabled={localizando} className={cn(boton, "border border-neutral-700 bg-neutral-900 hover:bg-neutral-800")}>
          <LocateFixed aria-hidden="true" className="size-5" />
          {localizando ? t("localizando") : t("usarUbicacion")}
        </button>
        {centro?.origen === "ubicacion" && <p className="text-sm text-neutral-400">{t("usandoUbicacion")}</p>}
        {errorUbicacion && <p role="alert" className="text-sm text-red-400">{t("errorUbicacion")}</p>}
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-lg font-bold">{t("radio")}</legend>
        <div className="grid grid-cols-4 gap-2">
          {RADIOS_KM.map((km) => (
            <label
              key={km}
              className={cn(
                "relative flex h-12 cursor-pointer items-center justify-center rounded-xl border font-semibold has-focus-visible:outline-2 has-focus-visible:outline-accent",
                radioKm === km ? "border-accent bg-accent/10 text-accent" : "border-neutral-700 bg-neutral-900"
              )}
            >
              <input type="radio" name="radio" className="sr-only" checked={radioKm === km} onChange={() => cambiar(() => setRadioKm(km))} />
              {t("km", { km })}
            </label>
          ))}
        </div>
      </fieldset>

      {vista.data && (
        <section aria-label={t("vistaPrevia")} className="flex flex-col gap-3">
          <MapaZona centro={vista.data.centro} radioKm={vista.data.radioKm} titulo={t("mapa", { km: vista.data.radioKm })} />
          <p role="status" className="text-neutral-300">{t("futbolines", { n: vista.data.numFutbolines })}</p>
        </section>
      )}
      {vista.error && <p role="alert" className="text-sm text-red-400">{vista.error.message}</p>}

      {guardar.error && <p role="alert" className="text-sm text-red-400">{guardar.error.message}</p>}
      {guardar.isSuccess && <p role="status" className="font-semibold text-accent">{guardar.variables ? t("guardada") : t("quitada")}</p>}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={!elegida || guardar.isPending} className={cn(boton, "flex-1 bg-accent text-accent-foreground hover:bg-accent/90")}>
          {t("guardar")}
        </button>
        {me.zona && (
          <button
            type="button"
            disabled={guardar.isPending}
            onClick={() => guardar.mutate(null, { onSuccess: () => setCentro(null) })}
            className={cn(boton, "border border-neutral-700 text-neutral-300 hover:bg-neutral-900")}
          >
            {t("quitar")}
          </button>
        )}
      </div>
      <p className="text-sm text-neutral-500">{t("privacidad")}</p>
    </form>
  );
}

export function ZonaPage() {
  const t = useTranslations("zona");
  const { token, loading } = useAuth();
  const router = useRouter();
  const { data: me, error, refetch } = useMe(token);
  return (
    <div className="h-svh overflow-y-auto pb-20 md:pb-0">
      <div className="mx-auto w-full max-w-3xl px-3 md:px-6">
        {/* Se llega desde el perfil, torneos o el aviso de arriba: se vuelve a donde se estaba. Abierta directamente, al perfil. */}
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? router.back() : router.replace("/app/perfil"))}
          className="flex h-11 cursor-pointer items-center gap-2 rounded text-sm font-semibold text-accent outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          {t("volver")}
        </button>
        {error ? (
          <EstadoError mensaje={t("errorCargar")} onRetry={() => refetch()} />
        ) : loading || !me || !token ? (
          <p role="status" className="p-8 text-center text-neutral-400">{t("cargando")}</p>
        ) : (
          <FormularioZona me={me} token={token} />
        )}
      </div>
    </div>
  );
}
