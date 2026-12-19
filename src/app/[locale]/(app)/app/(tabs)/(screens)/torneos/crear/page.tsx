"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { CrearTorneo } from "@/src/features/torneos/crear/CrearTorneo";
import { usePermisosTorneos } from "@/src/features/torneos/hooks/useTorneo";
import { Link } from "@/src/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("torneos.crear");
  const { token } = useAuth();
  const { data: permisos } = usePermisosTorneos(token);
  return (
    // En columna: el asistente ocupa el alto que sobra y deja sus botones abajo aunque el paso sea corto
    <div className="flex h-svh flex-col overflow-y-auto pb-20 md:pb-0">
      <Link href="/app/torneos" className="mx-auto flex h-11 w-full shrink-0 max-w-6xl items-center gap-2 px-3 text-sm font-semibold text-accent md:px-6">
        <ArrowLeft aria-hidden="true" className="size-5" />
        {t("volver")}
      </Link>
      <CrearTorneo puedeGrandes={!!permisos?.grandes} />
    </div>
  );
}
