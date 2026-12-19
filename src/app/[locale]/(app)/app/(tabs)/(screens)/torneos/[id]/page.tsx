"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { TorneoRuta } from "@/src/features/torneos/components/TorneoRuta";
import { Link } from "@/src/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useParams, useSearchParams } from "next/navigation";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { token, loading } = useAuth();
  const t = useTranslations("torneos.app");
  const parametros = useSearchParams();
  const enlace = parametros.get("t") ?? undefined;
  // Sin esperar a la sesión, un torneo privado se pediría sin identificar y saldría "no existe"
  if (loading) return null;
  return (
    <div className="h-svh overflow-y-auto pb-16 md:pb-0">
      <Link href="/app/torneos" className="mx-auto flex h-11 w-full max-w-6xl items-center gap-2 px-3 text-sm font-semibold text-accent md:px-6">
        <ArrowLeft aria-hidden="true" className="size-5" />
        {t("titulo")}
      </Link>
      <TorneoRuta id={id} token={token} enlace={enlace} partido={parametros.get("partido") ?? undefined} plaza={parametros.get("plaza") ?? undefined} codigo={parametros.get("i") ?? undefined} />
    </div>
  );
}
