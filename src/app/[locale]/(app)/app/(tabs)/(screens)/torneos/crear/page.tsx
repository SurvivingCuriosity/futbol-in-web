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
    <div className="h-svh overflow-y-auto pb-20 md:pb-0">
      <Link href="/app/torneos" className="mx-auto flex h-11 w-full max-w-6xl items-center gap-2 px-3 text-sm font-semibold text-accent md:px-6">
        <ArrowLeft aria-hidden="true" className="size-5" />
        {t("volver")}
      </Link>
      {/* Quien no puede crear lo sabrá al enviar: la API responde con el motivo */}
      <CrearTorneo puedeGrandes={!!permisos?.grandes} />
    </div>
  );
}
