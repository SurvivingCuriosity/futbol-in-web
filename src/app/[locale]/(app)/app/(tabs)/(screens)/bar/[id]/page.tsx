"use client";

import DetalleBarScreen from "@/src/features/futbolines/detalle/components/DetalleFutbolinScreen";
import { useGetBarInfo } from "@/src/features/futbolines/detalle/hooks/useGetBarInfo";
import { useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { BarDetalleSkeleton } from "@/src/shared/components/Skeleton";
import { useAllFutbolines } from "@/src/shared/hooks/useGetAllFutbolines";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";

export default function Page() {
  const params = useParams();
  const t = useTranslations("futbolines.detalle");

  const { data: allFutbolines, isLoading, error, refetch } = useAllFutbolines();

  const futbolin = allFutbolines?.find((f) => f.id === params?.id);
  const futbolines = allFutbolines?.filter((f) => f.googlePlaceId === futbolin?.googlePlaceId);

  const {
    data: bar,
    isLoading: isLoadingBar,
    error: errorBar,
  } = useGetBarInfo(futbolin?.googlePlaceId || "");

  const {
    data: owner,
    isLoading: loadingOwner,
    error: errorOwner,
  } = useGetFullUser(futbolin?.addedByUserId || "");

  // Orden: cargando -> error -> no existe -> contenido.
  // Antes "ya no existe" salía mientras aún se estaba cargando la lista.
  if (isLoading || isLoadingBar || loadingOwner)
    return (
      <GoBackWrapper>
        <BarDetalleSkeleton />
      </GoBackWrapper>
    );
  if (error || errorBar || errorOwner)
    return <EstadoError mensaje={t("errorCargarLocal")} onRetry={() => refetch()} />;
  if (!futbolin || !futbolines?.length)
    return <EstadoError mensaje={t("yaNoExiste")} />;
  if (!bar) return <EstadoError mensaje={t("sinInfoLocal")} />;

  return <DetalleBarScreen futbolines={futbolines} owner={owner} bar={bar} />;
}
