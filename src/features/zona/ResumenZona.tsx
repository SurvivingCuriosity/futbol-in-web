"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { ChevronRight, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMe } from "./hooks";

/** Entrada a la zona de juego desde el perfil, con la que hay puesta a la vista */
export function ResumenZona() {
  const t = useTranslations("zona");
  const { token } = useAuth();
  const { data: me } = useMe(token);
  if (!me) return null;

  return (
    <Link href="/app/perfil/zona" className="flex min-h-14 items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-2 hover:bg-neutral-900">
      <MapPin aria-hidden="true" className="size-6 shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{t("enPerfil")}</span>
        <span className="block truncate text-sm text-neutral-400">
          {me.zona ? `${me.zona.label.split(",")[0]} · ${t("km", { km: me.zona.radioKm })}` : t("sinZona")}
        </span>
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-neutral-500" />
    </Link>
  );
}
