"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { MiPerfilPage } from "@/src/features/user/detalle/components/MiPerfilPage";
import { FullUser, useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { faExclamationCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { UserStatus } from "futbol-in-core/enum";
import { Link } from "@/src/i18n/navigation";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { useTranslations } from "next-intl";
import { PerfilSkeleton } from "@/src/shared/components/Skeleton";

export default function Perfil() {
  const t = useTranslations("user.errores");
  const tVerificar = useTranslations("user.verificarEmail");
  const { user, loading: loadingAuth } = useAuth();

  const { data: fullUser, isLoading, error, refetch } = useGetFullUser(user?.id || "");

  if (loadingAuth || isLoading) return <PerfilSkeleton />;

  if (error || !fullUser)
    return <EstadoError mensaje={t("cargarTuPerfil")} onRetry={() => refetch()} />;

  return (
    <div className="flex h-full flex-col">
      {fullUser.user.status === UserStatus.MUST_CONFIRM_EMAIL && (
        <div role="alert" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-red-500 bg-red-500/15 px-4 py-3 text-sm">
          <p className="flex items-center gap-2 text-red-400">
            <FontAwesomeIcon icon={faExclamationCircle} />
            {tVerificar("aviso")}
          </p>
          <Link href="/app/confirmar-email" className="font-semibold underline underline-offset-4">
            {tVerificar("enlace")}
          </Link>
        </div>
      )}
      <MiPerfilPage user={fullUser as FullUser} />
    </div>
  );
}
