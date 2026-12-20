"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useCambios } from "@/src/features/torneos/gestion/useAccion";
import { Link, useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { AvatarEquipo } from "./AvatarEquipo";
import { useInvitacion } from "./useEquipos";

/** A donde lleva el enlace o el QR de un equipo: enseña quién invita y deja unirse */
export function UnirseEquipo({ codigo }: { codigo: string }) {
  const t = useTranslations("equipos.unirse");
  const tg = useTranslations("equipos");
  const router = useRouter();
  const { token } = useAuth();
  const { data: invitacion, isLoading } = useInvitacion(codigo, token);
  const { hacer, ocupado, fallo } = useCambios("/equipos", [["equipos"]], tg("errorGenerico"));

  if (isLoading) return <p className="p-8 text-center text-neutral-400" role="status">{t("cargando")}</p>;

  if (!invitacion) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center">
        <h1 className="text-xl font-bold">{t("noVale")}</h1>
        <p className="text-sm text-neutral-400">{t("noValeTexto")}</p>
        <Link href="/app/equipos" className="mt-2 flex h-12 items-center rounded-xl border border-accent px-5 font-semibold text-accent hover:bg-accent/10">
          {t("irAEquipos")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 p-8 text-center">
      <AvatarEquipo nombre={invitacion.nombre} color={invitacion.color} fotoUrl={invitacion.fotoUrl} className="size-24 text-4xl" />
      <h1 className="text-xl font-bold">{t("titulo", { creador: invitacion.creador.nombre, equipo: invitacion.nombre })}</h1>
      <p className="text-sm text-neutral-400">{invitacion.plaza ? t("textoPlaza", { nombre: invitacion.plaza }) : t("texto")}</p>
      {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
      <button
        type="button"
        disabled={ocupado}
        onClick={async () => (await hacer("/unirse", { method: "POST", body: { token: codigo } })) && router.push("/app/equipos")}
        className="mt-2 h-12 w-full cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60"
      >
        {t("boton")}
      </button>
    </div>
  );
}
