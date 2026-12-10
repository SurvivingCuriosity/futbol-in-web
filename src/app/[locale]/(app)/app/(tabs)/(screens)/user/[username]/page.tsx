"use client";

import { useGetFullUserByUsername } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { PerfilPublicoPage } from "@/src/features/user/publico/PerfilPublicoPage";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { PerfilSkeleton } from "@/src/shared/components/Skeleton";
import { useParams } from "next/navigation";

export default function Perfil() {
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
  if (error) return <EstadoError mensaje="No hemos podido cargar este perfil." onRetry={() => refetch()} />;
  if (!fullUser) return <EstadoError mensaje="Este jugador no existe." />;

  return <PerfilPublicoPage user={fullUser} />;
}
