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
    // En columna: el asistente ocupa el alto que sobra y deja sus botones abajo aunque el paso sea corto.
    // h-full y no h-svh: el hueco de la pantalla ya descuenta el menú inferior; con el alto de la ventana, el menú taparía los botones
    <div className="flex h-full flex-col overflow-y-auto">
      <Link href="/app/torneos" className="mx-auto flex h-11 w-full shrink-0 max-w-6xl items-center gap-2 px-3 text-sm font-semibold text-accent md:px-6">
        <ArrowLeft aria-hidden="true" className="size-5" />
        {t("volver")}
      </Link>
      <CrearTorneo puedeGrandes={!!permisos?.grandes} />
    </div>
  );
}
