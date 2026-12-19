"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { ChevronRight, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMisTorneos } from "../hooks/useTorneo";
import { TorneoResumen } from "../types";

/**
 * Atajo desde inicio a los torneos que se están jugando, uno por tarjeta. Solo salen el día
 * del torneo; para todo lo demás está la pestaña.
 */
export function TarjetaTorneos({ torneos }: { torneos: TorneoResumen[] }) {
  const t = useTranslations("torneos");
  const enJuego = torneos.filter((x) => x.estado === "en_curso" && !x.abandonado);
  if (!enJuego.length) return null;

  return (
    <ul className="torneos flex flex-col gap-3">
      {enJuego.map((x) => (
        <li key={x.id}>
          <Link
            href={`/app/torneos/${x.id}`}
            className="flex items-center gap-4 rounded-2xl border border-accent bg-black p-4 outline-none transition-colors duration-200 hover:bg-accent/10 focus-visible:ring-2 focus-visible:ring-accent md:p-5"
          >
            <Trophy aria-hidden="true" className="size-8 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-accent">{t("enJuegoTitulo")}</span>
              <span className="block truncate text-xl font-bold text-white">{x.nombre}</span>
            </span>
            <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-accent" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** La tarjeta con sus datos; mientras cargan (o si fallan) no pinta nada, inicio no depende de torneos */
export function EntradaTorneos() {
  const { token } = useAuth();
  const { data: torneos } = useMisTorneos(token);
  return torneos ? <TarjetaTorneos torneos={torneos} /> : null;
}
