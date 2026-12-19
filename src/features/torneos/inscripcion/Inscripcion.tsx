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

/** Lo que traía la dirección con la que se llegó: el código del enlace del torneo y el del QR de inscripción */
export type Acceso = { enlace?: string; codigo?: string };

const caja = "shrink-0 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-3";

/**
 * Lo que ve un jugador mientras el torneo admite parejas: cómo apuntarse con su
 * equipo, por qué no puede, o que ya está dentro (y cómo borrarse).
 */
export function Inscripcion({ torneo, acceso }: { torneo: TorneoDTO; acceso?: Acceso }) {
  const t = useTranslations("torneos.inscripcion");
  const { token } = useAuth();
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("errorGenerico"));
  const [apuntando, setApuntando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [categoria] = torneo.categorias;

  if (categoria?.fase !== "inscripcion") return null;

  const mia = torneo.parejas.find((p) => p.id === torneo.miParejaId);
  if (mia) {
    // Con la plaza pedida y sin aceptar, borrarse es retirar la solicitud
    const pendiente = mia.estado === "pendiente";
    return (
      <div className={caja}>
        <p className="font-semibold">{t(pendiente ? "pendiente" : "apuntado", { nombre: mia.nombre })}</p>
        <button type="button" onClick={() => setBorrando(true)} className="h-11 cursor-pointer rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900">
          {t(pendiente ? "retirar" : "borrarme")}
        </button>
        {borrando && (
          <DialogoConfirmar
            titulo={t(pendiente ? "retirarTitulo" : "borrarmeTitulo")}
            texto={t(pendiente ? "retirarTexto" : "borrarmeTexto")}
            confirmar={t(pendiente ? "siRetirar" : "siBorrarme")}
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
  const modos = torneo.modosInscripcion;
  // Las solicitudes sin aceptar no ocupan plaza
  const llena = !!categoria.plazas && torneo.parejas.filter((p) => p.estado !== "pendiente").length >= categoria.plazas;
  // Quien organiza ya tiene el código de su QR
  const codigo = modos.includes("qr") ? (acceso?.codigo ?? torneo.codigoInscripcion) : undefined;
  // De lo que el torneo admite, lo más directo que esta persona puede usar
  const directa = modos.includes("libre") || !!codigo;
  const conPassword = !directa && modos.includes("contrasena");
  const pide = modos.includes("aprobacion");
  const soloPide = pide && !directa && !conPassword;
  const volver = new URLSearchParams({ ...(acceso?.enlace && { t: acceso.enlace }), ...(acceso?.codigo && { i: acceso.codigo }) }).toString();
  const aviso = (texto: string) => <p className={`${caja} text-sm text-neutral-300`}>{texto}</p>;

  if (modos.includes("manual")) return organiza ? null : aviso(t("manual"));
  if (!torneo.inscripcionAbierta) return aviso(t("cerrada"));
  if (llena) return aviso(t("llena"));
  if (!directa && !conPassword && !pide) return aviso(t("escaneaQr"));
  const apuntarme = t(soloPide ? "pedirPlaza" : "apuntarme");

  return (
    <div className={caja}>
      <p className="font-semibold">{t(soloPide ? "conAprobacion" : "abierta")}</p>
      {token ? (
        <button type="button" onClick={() => setApuntando(true)} className="h-11 cursor-pointer rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90">
          {apuntarme}
        </button>
      ) : (
        <Link href={loginConRetorno(`/app/torneos/${torneo.id}`, volver && `?${volver}`)} className="flex h-11 items-center rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10">
          {t("iniciaSesion")}
        </Link>
      )}
      {apuntando && <DialogoApuntarse torneoId={torneo.id} password={conPassword ? (pide ? "opcional" : "obligatoria") : undefined} pide={soloPide} codigo={codigo} enlace={acceso?.enlace} onCerrar={() => setApuntando(false)} />}
    </div>
  );
}
