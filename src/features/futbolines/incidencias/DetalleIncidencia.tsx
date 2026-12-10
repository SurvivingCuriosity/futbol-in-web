"use client";

import { Skeleton } from "@/src/shared/components/Skeleton";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useConfirmDialog } from "@/src/shared/context/UIProvider/hooks/useUI";
import { useEliminarFutbolin } from "@/src/features/futbolines/editar/hooks/useEliminarFutbolin";
import { useGetFullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import {
  faCalendar,
  faIdBadge,
  faPen,
  faSkull,
  faTrash,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SpotDTO } from "futbol-in-core/types";
import { Button } from "futbol-in-ui";
import { useRouter } from "@/src/i18n/navigation";
import toast from "react-hot-toast";
import { useFormatter, useTranslations } from "next-intl";
import { useBorrarIncidencia } from "./hooks";
import { IncidenciaDTO } from "./types";

export const DetalleIncidencia = ({
  futbolin,
  incidencia,
  onClose,
}: {
  futbolin: SpotDTO;
  incidencia: IncidenciaDTO;
  onClose: () => void;
}) => {
  const router = useRouter();
  const t = useTranslations("futbolines.incidencias");
  const tComun = useTranslations("futbolines.comun");
  const format = useFormatter();
  const { confirm } = useConfirmDialog();
  const { user } = useAuth();
  const isAdmin = user?.role.includes("admin");
  const isFutbolinOwner = user?.id === futbolin.addedByUserId;
  const {
    data: reportedBy,
    isLoading: loadingUser,
    error: errorUser,
  } = useGetFullUser(incidencia.userId);

  const { mutate: borrarIncidencia, isPending: isBorrandoIncidencia } =
    useBorrarIncidencia();

  const { mutate: eliminarFutbolin, isPending: isEliminandoFutbolin } =
    useEliminarFutbolin();

  const handleEliminarIncidencia = async () => {
    const acepta = await confirm({
      title: t("confirmEliminarIncidencia"),
      description: tComun("noDeshacer"),
      confirmText: tComun("eliminar"),
      cancelText: tComun("cancelar"),
    });
    if (acepta) {
      borrarIncidencia({
        id: incidencia.id,
        spotId: futbolin.id,
      });
      onClose();
    }
  };

  const handleEliminarFutbolin = async () => {
    const acepta = await confirm({
      title: t("confirmEliminarFutbolin"),
      description: t("descEliminarFutbolin"),
      confirmText: tComun("eliminar"),
      cancelText: tComun("cancelar"),
    });
    if (acepta) {
      eliminarFutbolin({
        id: futbolin.id,
      });
      onClose();
    }
  };

  async function copyToClipboard(text: string) {
    if (navigator?.clipboard) {
      return navigator.clipboard.writeText(text);
    }
    // fallback antiguo
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  }

  return (
    <div className="flex flex-col gap-2">
      {isAdmin && (
        <div className="flex items-center gap-2 text-neutral-500">
          <FontAwesomeIcon icon={faIdBadge} />
          <p
            className="select-text text-sm"
            onClick={() => {
              copyToClipboard(futbolin.id)
                .then(() => toast.success(t("idCopiado")))
                .catch((e) => toast.error(t("noSePudoCopiar", { error: String(e) })));
            }}
          >
            {t("futbolinId", { id: futbolin.id })}
          </p>
        </div>
      )}
      <div className="flex items-center justify-between text-sm">
        {loadingUser ? (
          <Skeleton className="h-4 w-32" />
        ) : (
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faUser} />
            <p>{reportedBy?.user.name}</p>
          </div>
        )}
        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faCalendar} />
          <p>{format.dateTime(new Date(incidencia.createdAt))}</p>
        </div>
      </div>
      <p className="bg-neutral-800 text-neutral-300 p-2 my-4 rounded-xl">
        {incidencia.texto}
      </p>
      {errorUser && <p className="text-red-500">{t("ups", { mensaje: errorUser.message })}</p>}
      {isAdmin && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            label={t("eliminarFutbolin")}
            icon={faSkull}
            size="sm"
            variant="danger-outline"
            onClick={handleEliminarFutbolin}
            loading={isEliminandoFutbolin}
            disabled={isBorrandoIncidencia}
          />
          <Button
            label={t("eliminarIncidencia")}
            icon={faTrash}
            size="sm"
            variant="danger-outline"
            onClick={handleEliminarIncidencia}
            disabled={isEliminandoFutbolin}
            loading={isBorrandoIncidencia}
          />
          {(isAdmin || isFutbolinOwner) && (
            <Button
              label={t("editarFutbolin")}
              variant="neutral-outline"
              size="sm"
              icon={faPen}
              disabled={isEliminandoFutbolin || isBorrandoIncidencia}
              onClick={() => router.push(`/app/futbolines/${futbolin.id}/editar`)}
            />
          )}
        </div>
      )}
    </div>
  );
};
