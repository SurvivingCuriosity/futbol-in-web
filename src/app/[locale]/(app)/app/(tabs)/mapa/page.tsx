"use client";

import { MapaPage } from "@/src/features/mapa/MapaPage";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { MapaSkeleton } from "@/src/shared/components/Skeleton";
import { useAllFutbolines } from "@/src/shared/hooks/useGetAllFutbolines";
import { Suspense } from "react";
import { useTranslations } from "next-intl";

export default function MapaRoute() {
  const t = useTranslations("mapa");
  const { data: futbolines, isLoading, error, refetch } = useAllFutbolines();

  if (isLoading) return <MapaSkeleton />;
  if (error)
    return <EstadoError mensaje={t("errorCargarFutbolines")} onRetry={() => refetch()} />;

  return (
    <Suspense fallback={<MapaSkeleton />}>
      <MapaPage futbolines={futbolines ?? []} />
    </Suspense>
  );
}
