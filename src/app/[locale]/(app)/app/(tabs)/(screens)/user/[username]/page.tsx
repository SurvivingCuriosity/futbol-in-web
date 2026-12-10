"use client";

import { useGetFullUserByUsername } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { PerfilPublicoPage } from "@/src/features/user/publico/PerfilPublicoPage";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { useTranslations } from "next-intl";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { PerfilSkeleton } from "@/src/shared/components/Skeleton";
import { useParams } from "next/navigation";

export default function Perfil() {
  const t = useTranslations("user.errores");
  const params = useParams();

  const {
    data: fullUser,
    isLoading,
    error,
    refetch,
  } = useGetFullUserByUsername(params?.username as string);

  if (isLoading)
    return (
      <GoBackWrapper>
        <PerfilSkeleton />
      </GoBackWrapper>
    );
  if (error) return <EstadoError mensaje={t("cargarEstePerfil")} onRetry={() => refetch()} />;
  if (!fullUser) return <EstadoError mensaje={t("jugadorNoExiste")} />;

  return <PerfilPublicoPage user={fullUser} />;
}
