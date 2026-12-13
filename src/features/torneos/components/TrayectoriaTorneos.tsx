"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { pedir } from "../hooks/useTorneo";

type Entrada = {
  torneoId: string;
  torneo: string;
  fecha: string;
  cartelUrl: string | null;
  equipoId: string | null;
  pareja: string;
  companero: string | null;
  puestoFinal: number | null;
  parejas: number;
  jugados: number;
  ganados: number;
};

type Props = {
  /** Solo los torneos de este equipo mío */
  equipoId?: string;
  /** Qué decir si no hay ninguno; sin texto, la lista no ocupa sitio */
  vacio?: string;
  /** Título de la sección; en un diálogo que ya tiene el suyo no hace falta */
  conTitulo?: boolean;
};

/** Los torneos terminados que he jugado: con quién, en qué puesto y cuántos partidos */
export function TrayectoriaTorneos({ equipoId, vacio, conTitulo = false }: Props) {
  const t = useTranslations("torneos.trayectoria");
  const locale = useLocale();
  const { token } = useAuth();
  const { data } = useQuery({
    queryKey: ["torneos-trayectoria", equipoId ?? null],
    queryFn: () => pedir<Entrada[]>(`/torneos/trayectoria${equipoId ? `?equipoId=${equipoId}` : ""}`, { token }),
    enabled: !!token,
  });
  if (!data) return null;
  if (!data.length) return vacio ? <p className="text-sm text-neutral-400">{vacio}</p> : null;

  const fecha = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Madrid" });
  return (
    // torneos: en el perfil no hay sección naranja alrededor
    <section className="torneos" aria-labelledby={conTitulo ? "torneos-trayectoria" : undefined}>
      {conTitulo && <h2 id="torneos-trayectoria" className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-400">{t("titulo")}</h2>}
      <ul className="flex flex-col gap-2">
        {data.map((e) => (
          <li key={e.torneoId}>
            <Link href={`/app/torneos/${e.torneoId}`} className="flex items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-3 hover:bg-neutral-900">
              {/* eslint-disable-next-line @next/next/no-img-element -- dirección firmada y temporal del almacenamiento */}
              {e.cartelUrl && <img src={e.cartelUrl} alt="" className="h-14 w-10 shrink-0 rounded-md object-cover" />}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{e.torneo}</span>
                <span className="block truncate text-sm text-neutral-400">
                  {[fecha.format(new Date(e.fecha)), !equipoId && [e.pareja, e.companero && t("con", { nombre: e.companero })].filter(Boolean).join(" · ")].filter(Boolean).join(" · ")}
                </span>
                <span className="block truncate text-sm text-neutral-400">{t("partidos", { jugados: e.jugados, ganados: e.ganados })}</span>
              </span>
              {e.puestoFinal && (
                <span className={e.puestoFinal === 1 ? "shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground" : "shrink-0 rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-200"}>
                  {t("puesto", { n: e.puestoFinal, parejas: e.parejas })}
                </span>
              )}
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-neutral-500" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
