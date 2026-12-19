"use client";

import { FullUser } from "@/src/features/user/detalle/hooks/useGetFullUser";
import { Button } from "futbol-in-ui";
import { useRouter } from "@/src/i18n/navigation";
import { EstadoError } from "@/src/shared/components/EstadoError";
import { SelectorIdioma } from "@/src/shared/components/SelectorIdioma";
import { useTranslations } from "next-intl";
import { ResumenEquipos } from "@/src/features/equipos/ResumenEquipos";
import { ResumenZona } from "@/src/features/zona/ResumenZona";
import { TrayectoriaTorneos } from "@/src/features/torneos/components/TrayectoriaTorneos";
import { MainInfo } from "./MainInfo";
import { MisFutbolines } from "./MisFutbolines";
import { ConfirmarSalir } from "@/src/shared/components/ConfirmarSalir/ConfirmarSalir";
import { useState } from "react";
import { MedallasUsuario } from "@/src/features/user/detalle/components/MedallasUsuario";

export const MiPerfilPage = ({ user }: { user: FullUser }) => {
  const router = useRouter();
  const [saliendo, setSaliendo] = useState(false);
  const t = useTranslations("user");
  if (!user) return <EstadoError mensaje={t("errores.cargarTuPerfil")} />;

  return (
    <div className="p-3 flex flex-col gap-2 h-full max-w-4xl mx-auto">
      <MainInfo user={user.user} imagen={user.imagen || ""} />
      <MedallasUsuario createdAt={user.user.createdAt} user={user.user} futbolines={user.futbolines} />
      <div className="flex items-center gap-2 my-3">
        <Button
          label={t("perfil.editarPerfil")}
          variant="neutral-outline"
          size="sm"
          onClick={() => router.push("/app/perfil/editar")}
        />
        <Button label={t("perfil.salir")} variant="danger-outline" size="sm" onClick={() => setSaliendo(true)} />
        {saliendo && <ConfirmarSalir onCerrar={() => setSaliendo(false)} />}
        <SelectorIdioma className="ml-auto" />
      </div>
      <ResumenZona />
      <ResumenEquipos />
      <TrayectoriaTorneos conTitulo />
      <MisFutbolines futbolines={user.futbolines} />
    </div>
  );
};
