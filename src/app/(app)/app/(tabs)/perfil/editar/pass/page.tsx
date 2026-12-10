"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { EditarPassPage } from "@/src/features/user/editar/components/EditarPassPage";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { FormSkeleton } from "@/src/shared/components/Skeleton";

export default function Perfil() {
  const { user, loading: loadingAuth } = useAuth();
  const { data: fullUser, isLoading, error, refetch } = useGetFullUser(user?.id || "");

  if (loadingAuth || isLoading) return <FormSkeleton campos={3} />;
  if (error || !fullUser)
    return <EstadoError mensaje="No hemos podido cargar tu perfil." onRetry={() => refetch()} />;

  return <EditarPassPage user={fullUser.user} />;
}
