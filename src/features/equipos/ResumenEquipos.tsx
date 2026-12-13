"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { ChevronRight, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMisEquipos } from "./useEquipos";

/** Entrada a "Mis equipos" desde el perfil, con las invitaciones por responder a la vista */
export function ResumenEquipos() {
  const t = useTranslations("equipos.resumen");
  const { token } = useAuth();
  const { data: equipos } = useMisEquipos(token);
  if (!equipos) return null;
  const pendientes = equipos.filter((e) => e.pendienteDeMi).length;

  return (
    // torneos: los equipos son parte de los torneos y llevan su acento naranja
    <Link href="/app/equipos" className="torneos flex min-h-14 items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-2 hover:bg-neutral-900">
      <Users aria-hidden="true" className="size-6 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{t("titulo")}</span>
        <span className="block text-sm text-neutral-400">{t("cuantos", { n: equipos.length - pendientes })}</span>
      </span>
      {pendientes > 0 && <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">{t("pendientes", { n: pendientes })}</span>}
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-neutral-500" />
    </Link>
  );
}
