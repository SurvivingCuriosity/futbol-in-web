"use client";

import { Zona } from "@/src/features/zona/hooks";
import { Link } from "@/src/i18n/navigation";
import { cn } from "@/src/shared/utils/cn";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useTorneosPublicos } from "../hooks/useTorneo";
import { ListaTorneos } from "./ListaTorneos";

type Props = {
  /** Dónde abre cada torneo: la página pública o la de dentro de la app */
  base?: "/torneo" | "/app/torneos";
  /** Zona de juego de quien mira; sin ella (o sin cuenta) se enseñan todos */
  zona?: Zona | null;
  /** Torneos que ya salen en otra lista de la misma pantalla */
  ocultar?: string[];
  /** Avisa de si la lista es solo la de la zona, para que quien la titula no diga «cerca» de toda España */
  onCerca?: (cerca: boolean) => void;
};

const ESPERA_MS = 300;

/** Torneos públicos sin terminar: los de la zona de juego, con paso a toda España y un buscador */
export function TorneosAbiertos({ base = "/torneo", zona, ocultar = [], onCerca }: Props) {
  const t = useTranslations("torneos.abiertos");
  const [todos, setTodos] = useState(false);
  const [texto, setTexto] = useState("");
  // Se busca cuando se deja de escribir, no a cada letra
  const [q, setQ] = useState("");
  useEffect(() => {
    const espera = setTimeout(() => setQ(texto.trim().length >= 2 ? texto.trim() : ""), ESPERA_MS);
    return () => clearTimeout(espera);
  }, [texto]);

  // Buscar es siempre en toda España: quien escribe un nombre no quiere que se lo esconda su zona
  const cerca = !!zona && !todos && !q;
  useEffect(() => onCerca?.(cerca), [cerca, onCerca]);
  const { data, isLoading, error } = useTorneosPublicos({ ...(cerca && { zona }), ...(q && { q }) });
  const torneos = data?.filter((x) => !ocultar.includes(x.id));
  const pestana = (activa: boolean) =>
    cn("h-11 flex-1 cursor-pointer rounded-lg px-4 text-sm font-semibold", activa ? "bg-accent text-accent-foreground" : "text-neutral-300 hover:bg-neutral-800");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {zona && (
          <div role="group" aria-label={t("ambito")} className="flex rounded-xl border border-neutral-700 bg-neutral-900 p-1 md:w-80">
            <button type="button" aria-pressed={!todos} onClick={() => setTodos(false)} className={pestana(!todos)}>
              {t("cerca")}
            </button>
            <button type="button" aria-pressed={todos} onClick={() => setTodos(true)} className={pestana(todos)}>
              {t("todaEspana")}
            </button>
          </div>
        )}
        <label className="relative flex-1">
          <span className="sr-only">{t("buscar")}</span>
          <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={t("buscarEjemplo")}
            autoComplete="off"
            className="h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 pl-12 pr-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none"
          />
        </label>
      </div>

      {zona && !q && !todos && (
        <p className="text-sm text-neutral-400">
          {t("zona", { lugar: zona.label.split(",")[0], km: zona.radioKm })}{" "}
          <Link href="/app/perfil/zona" className="font-semibold text-accent underline">
            {t("cambiarZona")}
          </Link>
        </p>
      )}

      {isLoading ? (
        <p role="status" className="p-8 text-center text-muted-foreground">{t("cargando")}</p>
      ) : error || !torneos ? (
        <p role="alert" className="p-8 text-center text-muted-foreground">{t("error")}</p>
      ) : !torneos.length && (q || cerca) ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-lg font-semibold">{q ? t("sinResultados", { q }) : t("vacioCerca")}</p>
          {cerca && (
            <button type="button" onClick={() => setTodos(true)} className="mt-4 h-11 cursor-pointer rounded-xl border border-accent px-5 font-semibold text-accent hover:bg-accent/10">
              {t("verTodaEspana")}
            </button>
          )}
        </div>
      ) : (
        <ListaTorneos torneos={torneos} base={base} />
      )}
    </div>
  );
}
