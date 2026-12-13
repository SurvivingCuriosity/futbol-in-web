"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link } from "@/src/i18n/navigation";
import { loginConRetorno } from "@/src/shared/auth/rutasPublicas";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DialogoConfirmar } from "../components/DialogoConfirmar";
import { useAccion } from "../gestion/useAccion";
import { TorneoDTO } from "../types";
import { DialogoApuntarse } from "./DialogoApuntarse";

const caja = "shrink-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-3";

/**
 * Lo que ve un jugador mientras el torneo admite parejas: cómo apuntarse con su
 * equipo, por qué no puede, o que ya está dentro (y cómo borrarse).
 */
export function Inscripcion({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.inscripcion");
  const { token } = useAuth();
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("errorGenerico"));
  const [apuntando, setApuntando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [categoria] = torneo.categorias;

  if (categoria?.fase !== "inscripcion") return null;

  const mia = torneo.parejas.find((p) => p.id === torneo.miParejaId);
  if (mia) {
    return (
      <div className={caja}>
        <p className="font-semibold">{t("apuntado", { nombre: mia.nombre })}</p>
        <button type="button" onClick={() => setBorrando(true)} className="h-11 cursor-pointer rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900">
          {t("borrarme")}
        </button>
        {borrando && (
          <DialogoConfirmar
            titulo={t("borrarmeTitulo")}
            texto={t("borrarmeTexto")}
            confirmar={t("siBorrarme")}
            cancelar={t("no")}
            ocupado={ocupado}
            fallo={fallo}
            onConfirmar={async () => (await hacer(`/parejas/${mia.id}`, { method: "DELETE" })) && setBorrando(false)}
            onCerrar={() => setBorrando(false)}
          />
        )}
      </div>
    );
  }

  const organiza = torneo.miRol === "creador" || torneo.miRol === "organizador";
  const llena = !!categoria.plazas && torneo.parejas.length >= categoria.plazas;
  const aviso = (texto: string) => <p className={`${caja} text-sm text-neutral-300`}>{texto}</p>;

  if (torneo.modoInscripcion === "manual") return organiza ? null : aviso(t("manual"));
  if (!torneo.inscripcionAbierta) return aviso(t("cerrada"));
  if (llena) return aviso(t("llena"));

  return (
    <div className={caja}>
      <p className="font-semibold">{t("abierta")}</p>
      {token ? (
        <button type="button" onClick={() => setApuntando(true)} className="h-11 cursor-pointer rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90">
          {t("apuntarme")}
        </button>
      ) : (
        <Link href={loginConRetorno(`/app/torneos/${torneo.id}`)} className="flex h-11 items-center rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10">
          {t("iniciaSesion")}
        </Link>
      )}
      {apuntando && <DialogoApuntarse torneoId={torneo.id} onCerrar={() => setApuntando(false)} />}
    </div>
  );
}
