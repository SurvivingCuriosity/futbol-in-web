"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { ChevronRight, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMisTorneos } from "../hooks/useTorneo";
import { TorneoResumen } from "../types";

/**
 * Atajo desde inicio al torneo que se está jugando. Solo sale el día del torneo;
 * para todo lo demás está la pestaña.
 */
export function TarjetaTorneos({ torneos }: { torneos: TorneoResumen[] }) {
  const t = useTranslations("torneos");
  const enJuego = torneos.find((x) => x.estado === "en_curso" && !x.abandonado);
  if (!enJuego) return null;

  return (
    <Link
      href={`/app/torneos/${enJuego.id}`}
      className="torneos mb-4 flex items-center gap-4 rounded-2xl bg-accent p-4 text-accent-foreground md:mb-8 md:p-6"
    >
      <Trophy aria-hidden="true" className="size-8 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xl font-bold">{enJuego.nombre}</span>
        <span className="block truncate text-sm font-medium">{t("estado.en_curso")}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-6 shrink-0" />
    </Link>
  );
}

/** La tarjeta con sus datos; mientras cargan (o si fallan) no pinta nada, inicio no depende de torneos */
export function EntradaTorneos() {
  const { token } = useAuth();
  const { data: torneos } = useMisTorneos(token);
  return torneos ? <TarjetaTorneos torneos={torneos} /> : null;
}
