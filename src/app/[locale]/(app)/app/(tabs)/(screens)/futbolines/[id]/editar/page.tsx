"use client";

import { EditarFutbolinPage } from "@/src/features/futbolines/editar/components/EditarFutbolinPage";
import { useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { FormSkeleton } from "@/src/shared/components/Skeleton";
import { useAllFutbolines } from "@/src/shared/hooks/useGetAllFutbolines";
import { useParams } from "next/navigation";

export default function Page() {
  const params = useParams();

  const { data: futbolines, isLoading, error, refetch } = useAllFutbolines();
  const futbolin = futbolines?.find((f) => f.id === params?.id);

  const {
    data: owner,
    isLoading: loadingOwner,
    error: errorOwner,
  } = useGetFullUser(futbolin?.addedByUserId || "");

  // Orden: cargando -> error -> no existe -> contenido
  if (isLoading || loadingOwner) return <FormSkeleton campos={5} />;
  if (error || errorOwner)
    return <EstadoError mensaje="No hemos podido cargar este futbolín." onRetry={() => refetch()} />;
  if (!futbolin) return <EstadoError mensaje="Parece que este futbolín ya no existe." />;

  return <EditarFutbolinPage futbolin={futbolin} owner={owner?.user} />;
}
