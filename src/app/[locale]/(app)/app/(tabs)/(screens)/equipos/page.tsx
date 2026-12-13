"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { MisEquipos } from "@/src/features/equipos/MisEquipos";
import { useMisEquipos } from "@/src/features/equipos/useEquipos";
import { Link } from "@/src/i18n/navigation";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";

export default function Page() {
  const t = useTranslations("equipos");
  const { token, loading } = useAuth();
  const { data: equipos, isLoading, error, refetch } = useMisEquipos(token);

  return (
    <div className="h-svh overflow-y-auto pb-20 md:pb-0">
      <div className="mx-auto w-full max-w-3xl px-3 md:px-6">
        <Link href="/app/perfil" className="flex h-11 items-center gap-2 text-sm font-semibold text-accent">
          <ArrowLeft aria-hidden="true" className="size-5" />
          {t("volver")}
        </Link>
        {error ? (
          <EstadoError mensaje={t("errorCargar")} onRetry={() => refetch()} />
        ) : loading || isLoading || !equipos ? (
          <p role="status" className="p-8 text-center text-neutral-400">{t("cargando")}</p>
        ) : (
          <MisEquipos equipos={equipos} />
        )}
      </div>
    </div>
  );
}
