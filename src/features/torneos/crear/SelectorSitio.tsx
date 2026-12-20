"use client";

import SelectorDireccion from "@/src/shared/components/SelectorDireccion/SelectorDireccion";
import { useAllFutbolines } from "@/src/shared/hooks/useGetAllFutbolines";
import { cn } from "@/src/shared/utils/cn";
import { MapPin, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Sitio } from "./formulario";

const campo =
  "h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none";
const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";

/** Minúsculas y sin tildes, para que "penon" encuentre "Peñón" */
const plano = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const MAX_RESULTADOS = 6;

type Props = {
  sitio: Sitio;
  onChange: (sitio: Sitio) => void;
  /** Mensaje de error bajo el nombre del sitio, si lo hay */
  error?: React.ReactNode;
};

/**
 * Dónde se juega el torneo: un bar que ya está en el mapa de la app (se busca
 * entre los que hay) u otro sitio, con nombre y, si se quiere, dirección.
 */
export function SelectorSitio({ sitio, onChange, error }: Props) {
  const t = useTranslations("torneos.crear");
  const { data: bares = [] } = useAllFutbolines();
  const [modo, setModo] = useState<"bar" | "otro">(sitio?.tipo ?? "bar");
  const [busqueda, setBusqueda] = useState("");

  const cambiarModo = (nuevo: "bar" | "otro") => {
    setModo(nuevo);
    setBusqueda("");
    onChange(null);
  };

  const buscado = plano(busqueda.trim());
  const encontrados = buscado
    ? bares.filter((b) => plano(`${b.nombre} ${b.ciudad}`).includes(buscado)).slice(0, MAX_RESULTADOS)
    : [];
  const otro = sitio?.tipo === "otro" ? sitio : null;

  const pestana = (valor: "bar" | "otro", nombre: string, texto: string) => (
    <label
      className={cn(
        // relative: el input oculto (sr-only) se ancla a la tarjeta y no a la página
        "relative flex flex-1 cursor-pointer flex-col rounded-xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-accent",
        modo === valor ? "border-accent bg-accent/10" : "border-neutral-700 bg-neutral-900"
      )}
    >
      <input type="radio" name="sitio" checked={modo === valor} onChange={() => cambiarModo(valor)} className="sr-only" />
      <span className="font-semibold">{nombre}</span>
      <span className="mt-1 text-sm text-neutral-400">{texto}</span>
    </label>
  );

  return (
    // min-w-0: un fieldset no encoge por debajo de su contenido, y la dirección larga (en una línea) ensanchaba la página
    <fieldset className="min-w-0">
      <legend className="mb-1 text-lg font-bold">{t("sitio")}</legend>
      <p className="mb-3 text-sm text-neutral-400">{t("sitioAyuda")}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        {pestana("bar", t("sitioBar"), t("sitioBarTexto"))}
        {pestana("otro", t("sitioOtro"), t("sitioOtroTexto"))}
      </div>

      {modo === "bar" &&
        (sitio?.tipo === "bar" ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-accent/40 bg-accent/5 px-4 py-3">
            <MapPin aria-hidden="true" className="size-5 shrink-0 text-accent" />
            <span className="min-w-0 flex-1 truncate font-semibold">
              {[sitio.nombre, sitio.ciudad].filter(Boolean).join(" · ")}
            </span>
            <button type="button" onClick={() => onChange(null)} className="h-11 cursor-pointer px-2 text-sm font-semibold text-accent">
              {t("cambiar")}
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <label htmlFor="torneo-bar" className={etiqueta}>{t("buscarBar")}</label>
            <input
              id="torneo-bar"
              type="search"
              autoComplete="off"
              className={campo}
              value={busqueda}
              placeholder={t("buscarBarEjemplo")}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {encontrados.length > 0 && (
              <ul className="mt-2 flex flex-col overflow-hidden rounded-xl border border-neutral-700">
                {encontrados.map((b) => (
                  <li key={b.id} className="border-b border-neutral-800 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => {
                        onChange({ tipo: "bar", id: b.id, nombre: b.nombre, ciudad: b.ciudad });
                        setBusqueda("");
                      }}
                      className="flex min-h-12 w-full cursor-pointer flex-col justify-center bg-neutral-900 px-4 py-2 text-left hover:bg-neutral-800"
                    >
                      <span className="font-semibold">{b.nombre}</span>
                      <span className="text-sm text-neutral-400">{[b.direccion, b.ciudad].filter(Boolean).join(" · ")}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {buscado && !encontrados.length && <p className="mt-2 text-sm text-neutral-400">{t("sinBar")}</p>}
          </div>
        ))}

      {modo === "otro" && (
        <div className="mt-4 flex flex-col gap-4">
          <div>
            <label htmlFor="torneo-sitio" className={etiqueta}>{t("nombreSitio")}</label>
            <input
              id="torneo-sitio"
              className={campo}
              value={otro?.nombre ?? ""}
              maxLength={120}
              placeholder={t("nombreSitioEjemplo")}
              onChange={(e) => onChange({ ...otro, tipo: "otro", nombre: e.target.value })}
            />
          </div>
          <div>
            <span className={etiqueta}>{t("direccion")}</span>
            {otro?.direccion ? (
              <div className="flex items-center gap-3 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2">
                <MapPin aria-hidden="true" className="size-5 shrink-0 text-accent" />
                <span className="min-w-0 flex-1 truncate">{otro.direccion}</span>
                <button
                  type="button"
                  aria-label={t("quitarDireccion")}
                  onClick={() => onChange({ tipo: "otro", nombre: otro.nombre })}
                  className="flex size-11 cursor-pointer items-center justify-center"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>
            ) : (
              <>
                <SelectorDireccion
                  placeholder={t("buscarDireccion")}
                  onSelect={(d) =>
                    onChange({
                      tipo: "otro",
                      // Si no se ha escrito nombre, la propia dirección sirve para reconocer el sitio
                      nombre: otro?.nombre.trim() ? otro.nombre : d.nombre,
                      direccion: d.direccion,
                      lat: d.lat,
                      lng: d.lng,
                      googlePlaceId: d.googlePlaceId,
                    })
                  }
                />
                <p className="mt-1.5 text-sm text-neutral-400">{t("direccionAyuda")}</p>
              </>
            )}
          </div>
        </div>
      )}
      {error}
    </fieldset>
  );
}
