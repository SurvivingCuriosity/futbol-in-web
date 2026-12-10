"use client";

import { CampoSkeleton } from "@/src/shared/components/Skeleton";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { FormField, FormLabel } from "@/src/shared/components/FormField";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { useConfirmDialog } from "@/src/shared/context/UIProvider/hooks/useUI";
import { useEditarFutbolin } from "@/src/features/futbolines/editar/hooks/useEditarFutbolin";
import { useEliminarFutbolin } from "@/src/features/futbolines/editar/hooks/useEliminarFutbolin";
import {
  faInfoCircle,
  faPen,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { UserRole } from "futbol-in-core/enum";
import { SpotDTO, UserDTO } from "futbol-in-core/types";
import { Button, TextInput } from "futbol-in-ui";
import dynamic from "next/dynamic";
import { useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

const SelectorMunicipio = dynamic(
  () =>
    import("@/src/shared/components/SelectorMunicipio/SelectorMunicipio").then(
      (mod) => mod.SelectorMunicipio
    ),
  { ssr: false, loading: () => <CampoSkeleton /> }
);
const SelectorTipoFutbolin = dynamic(
  () =>
    import(
      "@/src/shared/components/SelectorTipoFutbolin/SelectorTipoFutbolin"
    ).then((mod) => mod.default),
  { ssr: false, loading: () => <CampoSkeleton /> }
);
const SelectorDistribucion = dynamic(
  () =>
    import(
      "@/src/shared/components/SelectorDistribucion/SelectorDistribucion"
    ).then((mod) => mod.default),
  { ssr: false, loading: () => <CampoSkeleton /> }
);
const SelectorBar = dynamic(
  () =>
    import("@/src/shared/components/SelectorBar/SelectorBar").then(
      (mod) => mod.default
    ),
  { ssr: false, loading: () => <CampoSkeleton /> }
);

type Props = {
  futbolin: SpotDTO;
  owner: UserDTO|undefined;
};

export const EditarFutbolinPage = ({ futbolin, owner }: Props) => {
  const { user } = useAuth();
  const { mutate: eliminarFutbolin, isPending: isEliminandoFutbolin } =
    useEliminarFutbolin();
  const { mutate: editarFutbolin, isPending: isEditandoFutbolin } =
    useEditarFutbolin();
  const { confirm } = useConfirmDialog();
  const router = useRouter();
  const t = useTranslations("futbolines.editar");
  const tComun = useTranslations("futbolines.comun");

  const isOwner = user?.id === owner?.id;
  const isAdmin = user?.role.includes(UserRole.ADMIN);
  const [hayCambios, setHayCambios] = useState(false);

  const [updatedFutbolin, setUpdatedFutbolin] = useState<SpotDTO>(futbolin);

  useEffect(() => {
    setHayCambios(JSON.stringify(futbolin) !== JSON.stringify(updatedFutbolin));
  }, [updatedFutbolin, futbolin]);

  const handleSubmit = async () => {
    if (!hayCambios || isEditandoFutbolin) return;
    const acepta = await confirm({
      title: tComun("seguro"),
      description: tComun("noDeshacer"),
      confirmText: t("actualizar"),
      cancelText: tComun("cancelar"),
    });
    if (acepta) {
      editarFutbolin({
        idFutbolin: futbolin.id,
        tipoFutbolin: updatedFutbolin.tipoFutbolin,
        distribucion: updatedFutbolin.distribucion,
        comentarios: updatedFutbolin.comentarios,
      });
    }
  };

  const handleEliminarFutbolin = async () => {
    const acepta = await confirm({
      title: tComun("seguro"),
      description: tComun("noDeshacer"),
      confirmText: tComun("eliminar"),
      cancelText: tComun("cancelar"),
    });
    if (acepta) {
      eliminarFutbolin({
        id: futbolin.id,
      });
      router.back();
    }
  };

  if (!isOwner && !isAdmin)
    return (
      <p>{t("soloPropietario")}</p>
    );

  return (
    <GoBackWrapper>
      <div className="p-3 flex flex-col max-w-2xl mx-auto bg-neutral-950/50 backdrop-blur-xs rounded-xl md:mt-12 md:border border-neutral-600 md:p-8 overflow-y-auto">
        <h1 className="font-bold text-2xl text-primary mb-3">
          {t("titulo")}
        </h1>
        <div className="flex items-center gap-1 bg-neutral-800 rounded-lg p-2 text-xs text-neutral-500 mb-3">
          <FontAwesomeIcon icon={faInfoCircle} />
          <p>
            {t("aviso")}
          </p>
        </div>
        <FormField>
          <FormLabel>{tComun("ciudad")}</FormLabel>
          <SelectorMunicipio
            onSelect={() => {}}
            value={{
              label: updatedFutbolin.ciudad,
              value: updatedFutbolin.ciudad,
              subLabel: updatedFutbolin.ciudad,
            }}
            disabled
          />
        </FormField>

        <FormField>
          <FormLabel>{t("establecimiento")}</FormLabel>
          <SelectorBar
            onSelect={() => {}}
            ciudad={""}
            value={{
              label: futbolin.nombre,
              value: futbolin.nombre,
            }}
            disabled
          />
        </FormField>

        <div className="flex items-center gap-2">
          <FormField>
            <FormLabel>{tComun("tipoFutbolin")}</FormLabel>
            <SelectorTipoFutbolin
              value={updatedFutbolin.tipoFutbolin}
              onSelect={(nuevoTipo) =>
                setUpdatedFutbolin({
                  ...updatedFutbolin,
                  tipoFutbolin: nuevoTipo,
                })
              }
            />
          </FormField>
          <FormField>
            <FormLabel>{tComun("distribucion")}</FormLabel>
            <SelectorDistribucion
              value={updatedFutbolin.distribucion}
              onSelect={(nuevaDistribucion) =>
                setUpdatedFutbolin({
                  ...updatedFutbolin,
                  distribucion: nuevaDistribucion,
                })
              }
            />
          </FormField>
        </div>
        <FormField>
          <FormLabel>{tComun("comentarios")}</FormLabel>
          <textarea
            value={updatedFutbolin.comentarios}
            onChange={(t) => {
              setUpdatedFutbolin((prev) => ({
                ...prev,
                comentarios: t.target.value,
              }));
            }}
            className="border border-neutral-500 rounded-xl min-h-20 max-h-40 p-2 text-sm"
            placeholder={tComun("comentariosPlaceholder")}
          ></textarea>
        </FormField>
        <div className="flex items-center gap-2">
          <Button
            label={t("actualizar")}
            onClick={handleSubmit}
            icon={faPen}
            disabled={!hayCambios || isEliminandoFutbolin}
            size="sm"
          />
          {(isOwner || isAdmin) && (
            <Button
              label={tComun("eliminar")}
              onClick={handleEliminarFutbolin}
              icon={faTrash}
              variant="danger-outline"
              size="sm"
              loading={isEliminandoFutbolin}
            />
          )}
        </div>
      </div>
    </GoBackWrapper>
  );
};
