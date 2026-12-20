"use client";

import { FullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { Link } from "@/src/i18n/navigation";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { Button } from "@/src/shared/components/ui/button";
import { Settings } from "lucide-react";
import { useTranslations } from "next-intl";
import { ResumenEquipos } from "@/src/features/equipos/ResumenEquipos";
import { TrayectoriaTorneos } from "@/src/features/torneos/components/TrayectoriaTorneos";
import { ResumenZona } from "@/src/features/zona/ResumenZona";
import { PerfilLayout } from "./PerfilLayout";

export const MiPerfilPage = ({ user }: { user: FullUser }) => {
  const t = useTranslations("user");
  if (!user) return <EstadoError mensaje={t("errores.cargarTuPerfil")} />;

  return (
    <PerfilLayout
      user={user}
      antes={
        <>
          {/* Zona de juego y equipos, lado a lado cuando hay sitio */}
          <div className="grid gap-3 empty:hidden @2xl:grid-cols-2">
            <ResumenZona />
            <ResumenEquipos />
          </div>
          <TrayectoriaTorneos conTitulo />
        </>
      }
      vacio={
        <>
          <p>{t("perfil.sinFutbolines")}</p>
          <Link href="/app/agregar" className="mt-2 inline-block font-semibold text-primary underline-offset-4 hover:underline">
            {t("perfil.agregarPrimero")}
          </Link>
        </>
      }
      acciones={
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline" className="h-11 flex-1 rounded-full border-neutral-700 bg-transparent px-6 text-[15px] font-semibold text-white hover:border-neutral-500 hover:bg-neutral-900 hover:text-white @xl:flex-none dark:border-neutral-700 dark:bg-transparent dark:hover:bg-neutral-900">
            <Link href="/app/perfil/editar">{t("perfil.editarPerfil")}</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 flex-1 rounded-full border-neutral-700 bg-transparent px-6 text-[15px] font-semibold text-white hover:border-neutral-500 hover:bg-neutral-900 hover:text-white @xl:flex-none dark:border-neutral-700 dark:bg-transparent dark:hover:bg-neutral-900">
            <Link href="/app/perfil/ajustes">
              <Settings aria-hidden="true" className="size-5" />
              {t("ajustes.titulo")}
            </Link>
          </Button>
        </div>
      }
    />
  );
};
