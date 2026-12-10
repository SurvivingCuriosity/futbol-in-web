"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { MiPerfilPage } from "@/src/features/user/detalle/components/MiPerfilPage";
import { FullUser, useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { faExclamationCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { UserStatus } from "futbol-in-core/enum";
import { Link } from "@/src/i18n/navigation";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { PerfilSkeleton } from "@/src/shared/components/Skeleton";

export default function Perfil() {
  const { user, loading: loadingAuth } = useAuth();

  const { data: fullUser, isLoading, error, refetch } = useGetFullUser(user?.id || "");

  if (loadingAuth || isLoading) return <PerfilSkeleton conBotones />;

  if (error || !fullUser)
    return <EstadoError mensaje="No hemos podido cargar tu perfil." onRetry={() => refetch()} />;

  return (
    <>
      {fullUser && fullUser?.user.status === UserStatus.MUST_CONFIRM_EMAIL && (
        <div className="h-12 bg-red-500/20 w-full flex items-center px-4 border-b border-red-500">
          <FontAwesomeIcon
            icon={faExclamationCircle}
            className="mr-2 text-red-500"
          />
          <p className="text-red-500">Debes verificar tu correo electrónico</p>
          <Link
            href={"/app/confirmar-email"}
            className="ml-4 underline underline-offset-2"
          >
            Verificar correo
          </Link>
        </div>
      )}
      <MiPerfilPage user={fullUser as FullUser} />
    </>
  );
}
