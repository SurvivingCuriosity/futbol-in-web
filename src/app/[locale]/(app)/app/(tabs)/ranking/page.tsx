"use client";

import { RankingPage } from "@/src/features/ranking/components/RankingPage";
import { useGetRanking } from "@/src/features/ranking/hooks/useRanking";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { RankingSkeleton } from "@/src/shared/components/Skeleton";
import { useTranslations } from "next-intl";

export default function RankingRoute() {
  const t = useTranslations("ranking");
  const { data: usuarios, isLoading, error, refetch } = useGetRanking();

  if (isLoading) return <RankingSkeleton />;
  if (error)
    return <EstadoError mensaje={t("errorCargar")} onRetry={() => refetch()} />;

  return (
    <div className="overflow-y-auto h-svh pb-16 md:pb-0">
      <RankingPage usuarios={usuarios || []} />
    </div>
  );
}
