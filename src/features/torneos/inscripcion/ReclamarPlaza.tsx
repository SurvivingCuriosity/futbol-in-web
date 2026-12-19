"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Link, useRouter } from "@/src/i18n/navigation";
import { loginConRetorno } from "@/src/shared/auth/rutasPublicas";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { CLASE_DIALOGO } from "../components/DialogoConfirmar";
import { useAccion } from "../gestion/useAccion";
import { pedir } from "../hooks/useTorneo";
import { TorneoDTO } from "../types";
import { limpiarCodigo } from "./plaza";

type Plaza = { parejaId: string; pareja: string; jugador: string; companero: string | null };

const principal = "h-12 flex-2 cursor-pointer rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60";
const neutro = "flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-neutral-700 px-4 font-semibold hover:bg-neutral-900";

type Props = {
  torneo: TorneoDTO;
  /** Código que trae el enlace o el QR de la plaza: el diálogo se abre solo */
  codigoInicial?: string;
};

/**
 * Quien fue apuntado sin cuenta se queda su plaza con el código que le da quien
 * organiza (QR, enlace o dictado). Antes de vincular se enseña de quién es.
 */
export function ReclamarPlaza({ torneo, codigoInicial }: Props) {
  const t = useTranslations("torneos.plazas");
  const { token } = useAuth();
  const router = useRouter();
  const [abierto, setAbierto] = useState(!!codigoInicial);
  const [codigo, setCodigo] = useState(codigoInicial ? limpiarCodigo(codigoInicial) : "");
  const [texto, setTexto] = useState("");
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("errorGenerico"));

  const plaza = useQuery({
    queryKey: ["torneo-plaza", torneo.id, codigo],
    queryFn: () => pedir<Plaza>(`/torneos/${torneo.id}/plazas/${codigo}`, { token }),
    enabled: abierto && !!token && !!codigo,
    retry: false,
  });

  // Visto con el enlace un torneo solo para participantes no se sabe quién hay: el código es justo cómo se entra
  const quedanPlazas = torneo.restringido || torneo.parejas.some((p) => !p.equipoId && p.jugadores.some((j) => !j.userId));
  const ofrecer = !!token && !torneo.miParejaId && quedanPlazas;
  if (!abierto && !ofrecer) return null;

  const cerrar = () => {
    setAbierto(false);
    setCodigo("");
    setTexto("");
  };
  const reclamar = async () => {
    // Ya como jugador: a la página del torneo dentro de la app, sin el código en la dirección
    if (await hacer(`/plazas/${codigo}/reclamar`, { method: "POST" })) router.push(`/app/torneos/${torneo.id}`);
  };
  const volver = () => {
    const busqueda = new URLSearchParams(window.location.search);
    busqueda.set("plaza", codigo);
    return loginConRetorno(`/app/torneos/${torneo.id}`, `?${busqueda}`);
  };

  return (
    <>
      {ofrecer && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-3">
          <p className="text-sm text-neutral-300">{t("pregunta")}</p>
          <button type="button" onClick={() => setAbierto(true)} className="h-11 cursor-pointer rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10">
            {t("tengoCodigo")}
          </button>
        </div>
      )}
      <Dialog open={abierto} onOpenChange={(a) => !a && cerrar()}>
        <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "sm:max-w-md")}>
          <DialogHeader>
            <DialogTitle>{t("titulo")}</DialogTitle>
            <DialogDescription>{t("ayuda")}</DialogDescription>
          </DialogHeader>

          {!token ? (
            <>
              <p className="text-neutral-200">{t("sinSesion")}</p>
              <div className="flex gap-3">
                <button type="button" onClick={cerrar} className={neutro}>{t("cerrar")}</button>
                <Link href={volver()} className={cn(principal, "flex items-center justify-center")}>{t("iniciarSesion")}</Link>
              </div>
            </>
          ) : plaza.data ? (
            <>
              <div className="rounded-xl border border-accent/40 bg-accent/5 p-4">
                <p className="text-lg font-semibold">{t("esTuya", { jugador: plaza.data.jugador, pareja: plaza.data.pareja })}</p>
                {plaza.data.companero && <p className="mt-1 text-neutral-300">{t("conCompanero", { companero: plaza.data.companero })}</p>}
              </div>
              <p className="text-sm text-neutral-400">{t("consecuencia")}</p>
              {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
              <div className="flex gap-3">
                <button type="button" onClick={cerrar} className={neutro}>{t("noSoyYo")}</button>
                <button type="button" onClick={reclamar} disabled={ocupado} className={principal}>{t("siEsMia")}</button>
              </div>
            </>
          ) : codigo && plaza.isLoading ? (
            <p role="status" className="text-neutral-300">{t("buscando")}</p>
          ) : (
            <form
              noValidate
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (limpiarCodigo(texto)) setCodigo(limpiarCodigo(texto));
              }}
            >
              <div>
                <label htmlFor="plaza-codigo" className="mb-1.5 block text-sm font-medium text-neutral-300">{t("codigo")}</label>
                <input
                  id="plaza-codigo"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="ABCD-EFGH"
                  className="h-14 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-center font-mono text-2xl uppercase tracking-widest text-neutral-50 placeholder:text-neutral-600 focus:border-accent focus:outline-none"
                />
              </div>
              {plaza.error && (
                <p role="alert" className="text-sm text-red-400">
                  {plaza.error.message !== "Error" ? plaza.error.message : t("errorGenerico")}
                </p>
              )}
              <div className="flex gap-3">
                <button type="button" onClick={cerrar} className={neutro}>{t("cerrar")}</button>
                <button type="submit" className={principal}>{t("continuar")}</button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
