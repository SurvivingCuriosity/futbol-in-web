"use client";

import { CLASE_DIALOGO, DialogoConfirmar } from "@/src/features/torneos/components/DialogoConfirmar";
import { TrayectoriaTorneos } from "@/src/features/torneos/components/TrayectoriaTorneos";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { useCambios } from "@/src/features/torneos/gestion/useAccion";
import { Pencil, Plus, QrCode, Trash2, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AvatarEquipo } from "./AvatarEquipo";
import { FormularioEquipo } from "./FormularioEquipo";
import { InvitacionesEquipo } from "./InvitacionesEquipo";
import { InvitarEquipo } from "./InvitarEquipo";
import { EquipoDTO } from "./types";

const icono = "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-800 hover:text-neutral-50";
const secundario = "h-11 cursor-pointer rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900";

type Abierto =
  | { tipo: "crear" }
  | { tipo: "editar" | "invitar" | "retirar" | "disolver" | "torneos"; equipo: EquipoDTO }
  | null;

/**
 * Los equipos de quien mira: invitaciones por responder arriba, y debajo los
 * suyos, con lo que se puede hacer con cada uno según su estado.
 */
export function MisEquipos({ equipos }: { equipos: EquipoDTO[] }) {
  const t = useTranslations("equipos");
  const tt = useTranslations("torneos.trayectoria");
  const { hacer, ocupado, fallo } = useCambios("/equipos", [["equipos"]], t("errorGenerico"));
  const [abierto, setAbierto] = useState<Abierto>(null);
  const cerrar = () => setAbierto(null);

  const invitaciones = equipos.filter((e) => e.pendienteDeMi);
  const mios = equipos.filter((e) => !e.pendienteDeMi);
  /** El otro jugador del equipo: quien lo creó si me invitaron, o mi invitado */
  const companero = (e: EquipoDTO) => (e.soyCreador ? e.jugadores[1] : e.jugadores[0]);

  const estado = (e: EquipoDTO) => {
    const otro = companero(e);
    if (!otro) return t("sinCompanero");
    if (e.estado !== "activo") return t("esperando", { nombre: otro.nombre });
    return t(otro.userId ? "con" : "conSinCuenta", { nombre: otro.nombre });
  };

  return (
    // relative: ancla lo oculto (sr-only) a la pantalla y no a la página
    <div className="relative flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
          <p className="mt-1 text-sm text-neutral-400">{t("intro")}</p>
        </div>
        <button type="button" onClick={() => setAbierto({ tipo: "crear" })} className="flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-accent-foreground hover:bg-accent/90">
          <Plus aria-hidden="true" className="size-5" />
          {t("crear")}
        </button>
      </header>

      {fallo && !abierto && <p role="alert" className="text-sm text-red-400">{fallo}</p>}

      <InvitacionesEquipo equipos={equipos} />

      {mios.length === 0 ? (
        invitaciones.length === 0 && <p className="rounded-2xl border border-dashed border-neutral-800 p-8 text-center text-neutral-400">{t("vacio")}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {mios.map((e) => (
            <li key={e.id} aria-label={e.nombre} className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-3">
              <AvatarEquipo nombre={e.nombre} color={e.color} fotoUrl={e.fotoUrl} />
              {/* basis-28: con cuatro botones en un móvil, estos bajan a otra línea en vez de dejar el texto sin sitio */}
              <span className="min-w-0 flex-1 basis-28">
                <span className="block truncate font-semibold">{e.nombre}</span>
                <span className="block truncate text-sm text-neutral-400">{estado(e)}</span>
              </span>
              {e.estado === "activo" ? (
                <span className="ml-auto flex">
                  {/* El compañero aún no tiene cuenta: el enlace para que ocupe su plaza cuando la tenga */}
                  {e.tokenUnion && (
                    <button type="button" className={icono} aria-label={t("plazaTitulo", { nombre: companero(e).nombre })} onClick={() => setAbierto({ tipo: "invitar", equipo: e })}>
                      <QrCode aria-hidden="true" className="size-5" />
                    </button>
                  )}
                  <button type="button" className={icono} aria-label={t("torneosDe", { nombre: e.nombre })} onClick={() => setAbierto({ tipo: "torneos", equipo: e })}>
                    <Trophy aria-hidden="true" className="size-5" />
                  </button>
                  <button type="button" className={icono} aria-label={t("editar", { nombre: e.nombre })} onClick={() => setAbierto({ tipo: "editar", equipo: e })}>
                    <Pencil aria-hidden="true" className="size-5" />
                  </button>
                  <button type="button" className={icono} aria-label={t("disolver", { nombre: e.nombre })} onClick={() => setAbierto({ tipo: "disolver", equipo: e })}>
                    <Trash2 aria-hidden="true" className="size-5" />
                  </button>
                </span>
              ) : (
                e.soyCreador && (
                  <span className="flex flex-wrap gap-2">
                    {/* El código solo vale mientras no se haya invitado a nadie por su usuario */}
                    {!companero(e) && e.tokenUnion && (
                      <button type="button" className="h-11 cursor-pointer rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10" onClick={() => setAbierto({ tipo: "invitar", equipo: e })}>
                        {t("invitar")}
                      </button>
                    )}
                    <button type="button" className={secundario} onClick={() => setAbierto({ tipo: "retirar", equipo: e })}>
                      {companero(e) ? t("retirar") : t("borrar")}
                    </button>
                  </span>
                )
              )}
            </li>
          ))}
        </ul>
      )}

      {abierto?.tipo === "crear" && <FormularioEquipo onCerrar={cerrar} />}
      {abierto?.tipo === "torneos" && (
        <Dialog open onOpenChange={(a) => !a && cerrar()}>
          <DialogContent showCloseButton={false} className={CLASE_DIALOGO} aria-describedby={undefined}>
            <DialogHeader>
              <DialogTitle>{t("torneosDe", { nombre: abierto.equipo.nombre })}</DialogTitle>
            </DialogHeader>
            <TrayectoriaTorneos equipoId={abierto.equipo.id} vacio={tt("vacio")} />
            <button type="button" onClick={cerrar} className="h-11 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">{t("cerrar")}</button>
          </DialogContent>
        </Dialog>
      )}
      {abierto?.tipo === "editar" && <FormularioEquipo equipo={abierto.equipo} onCerrar={cerrar} />}
      {abierto?.tipo === "invitar" && <InvitarEquipo equipo={abierto.equipo} onCerrar={cerrar} />}
      {abierto?.tipo === "retirar" && (
        <DialogoConfirmar
          titulo={companero(abierto.equipo) ? t("retirarTitulo") : t("borrarTitulo", { nombre: abierto.equipo.nombre })}
          texto={t("retirarTexto", { nombre: abierto.equipo.nombre })}
          confirmar={companero(abierto.equipo) ? t("siRetirar") : t("siBorrar")}
          cancelar={t("no")}
          ocupado={ocupado}
          fallo={fallo}
          onConfirmar={async () => (await hacer(`/${abierto.equipo.id}/rechazar`, { method: "POST", body: {} })) && cerrar()}
          onCerrar={cerrar}
        />
      )}
      {abierto?.tipo === "disolver" && (
        <DialogoConfirmar
          titulo={t("disolverTitulo", { nombre: abierto.equipo.nombre })}
          texto={t("disolverTexto")}
          confirmar={t("siDisolver")}
          cancelar={t("no")}
          ocupado={ocupado}
          fallo={fallo}
          onConfirmar={async () => (await hacer(`/${abierto.equipo.id}`, { method: "DELETE" })) && cerrar()}
          onCerrar={cerrar}
        />
      )}
    </div>
  );
}
