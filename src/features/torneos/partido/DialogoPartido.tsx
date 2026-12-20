"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Aviso } from "../components/Aviso";
import { CLASE_DIALOGO, DialogoConfirmar } from "../components/DialogoConfirmar";
import { useAccion } from "../gestion/useAccion";
import { ParejaDTO, PartidoDTO, TorneoDTO } from "../types";
import { FilaMarcador, leerMarcador } from "./marcador";

const ARBITRA = ["creador", "organizador", "arbitro"];
const ORGANIZA = ["creador", "organizador"];
/** Estados en los que una pareja puede meter su resultado */
const JUGABLE = ["pendiente", "llamado", "en_juego"];

type Props = { torneo: TorneoDTO; partido: PartidoDTO; onCerrar: () => void };

/**
 * Todo lo de un partido: qué se juega, cómo va y lo que puede hacer quien mira
 * según sea jugador (enviar o confirmar el resultado), organización (resultado
 * definitivo, no presentados, mesa) o público (solo ver).
 */
export function DialogoPartido({ torneo, partido, onCerrar }: Props) {
  const t = useTranslations("torneos.resultado");
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("errorGenerico"));
  const categoria = torneo.categorias.find((c) => c.id === partido.categoriaId) ?? torneo.categorias[0];
  const formato = partido.formato ?? categoria.formatoCuadro;
  const pareja = (id: string | null): ParejaDTO | undefined => torneo.parejas.find((p) => p.id === id);
  const [A, B] = [pareja(partido.parejaA), pareja(partido.parejaB)];
  const nombre = (p?: ParejaDTO) => p?.nombre ?? t("porDecidir");

  const arbitra = ARBITRA.includes(torneo.miRol ?? "");
  const organiza = ORGANIZA.includes(torneo.miRol ?? "");
  const juega = !!torneo.miParejaId && [partido.parejaA, partido.parejaB].includes(torneo.miParejaId);
  const completo = !!A && !!B;
  const terminado = partido.estado === "finalizado";
  // Con el cuadro abierto los grupos ya no se tocan: el cuadro salió de su clasificación
  const gruposCerrados = partido.fase === "grupos" && categoria.fase !== "grupos";
  const [corrigiendo, setCorrigiendo] = useState(false);
  const [rechazando, setRechazando] = useState(false);
  const [ausente, setAusente] = useState<ParejaDTO | null>(null);
  const [aviso, setAviso] = useState<"goles" | "faltan" | null>(null);
  // Se parte del resultado que haya: sirve para corregir y para resolver una disputa
  const [filas, setFilas] = useState<FilaMarcador[]>(() =>
    Array.from({ length: formato.mejorDe }, (_, i) => ({ a: String(partido.juegos[i]?.a ?? ""), b: String(partido.juegos[i]?.b ?? "") }))
  );

  const mete = completo && (arbitra ? !terminado || corrigiendo : juega && JUGABLE.includes(partido.estado));
  const rival = partido.estado === "enviado" && juega && partido.enviadoPor !== torneo.miParejaId;
  const lectura = leerMarcador(filas, formato);
  const ruta = `/partidos/${partido.id}`;

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setAviso(lectura.error);
    if (lectura.error) return;
    if (await hacer(`${ruta}/resultado`, { method: "POST", body: { juegos: lectura.juegos } })) onCerrar();
  };
  const responder = async (verbo: "confirmar" | "rechazar") => (await hacer(`${ruta}/${verbo}`, { method: "POST", body: {} })) && onCerrar();
  const escribir = (i: number, lado: "a" | "b", valor: string) => {
    setAviso(null);
    setFilas(filas.map((f, n) => (n === i ? { ...f, [lado]: valor } : f)));
  };

  const estado = () => {
    const quien = nombre(pareja(partido.enviadoPor));
    if (!completo) return t("faltaRival");
    if (partido.estado === "disputa") return arbitra ? t("disputaOrga") : t("disputa");
    if (partido.estado === "enviado") {
      if (rival) return t("confirmaTu", { nombre: quien });
      if (juega) return t("esperando", { nombre: nombre(partido.parejaA === torneo.miParejaId ? B : A) });
      return t("pendienteConfirmar", { nombre: quien });
    }
    return partido.juegos.length ? null : mete ? null : t("sinJugar");
  };
  const mensaje = estado();
  const secundario = "h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900 disabled:opacity-60";
  const principal = "h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60";

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={CLASE_DIALOGO}>
        <DialogHeader>
          <DialogTitle>{t("contra", { a: nombre(A), b: nombre(B) })}</DialogTitle>
          <DialogDescription>
            {partido.mesa !== null && `${t("mesa", { mesa: partido.mesa })} · `}
            {t("formato", { mejorDe: formato.mejorDe, goles: formato.golesPorJuego })}
          </DialogDescription>
        </DialogHeader>

        {mensaje && <Aviso>{mensaje}</Aviso>}

        {mete ? (
          <form onSubmit={guardar} noValidate className="flex flex-col gap-3">
            <div className="grid grid-cols-[1fr_repeat(var(--juegos),3.5rem)] items-center gap-2" style={{ "--juegos": lectura.filas } as React.CSSProperties}>
              <span />
              {Array.from({ length: lectura.filas }, (_, i) => (
                <span key={i} className="text-center text-xs text-neutral-400">{formato.mejorDe > 1 ? t("juego", { n: i + 1 }) : ""}</span>
              ))}
              {([["a", A], ["b", B]] as const).map(([lado, p]) => (
                <div key={lado} className="contents">
                  <span className="truncate font-semibold">{nombre(p)}</span>
                  {Array.from({ length: lectura.filas }, (_, i) => (
                    <input
                      key={i}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={formato.golesPorJuego}
                      aria-label={t("golesDe", { nombre: nombre(p), n: i + 1 })}
                      className="h-12 w-14 rounded-xl border border-neutral-700 bg-neutral-900 text-center text-lg font-bold tabular-nums text-neutral-50 [appearance:textfield] focus:border-accent focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
                      value={filas[i][lado]}
                      onChange={(e) => escribir(i, lado, e.target.value)}
                    />
                  ))}
                </div>
              ))}
            </div>
            {aviso && (
              <p className="text-sm text-red-400">
                {aviso === "goles" ? t("errorGoles", { goles: formato.golesPorJuego }) : t("errorFaltan", { n: Math.ceil(formato.mejorDe / 2) })}
              </p>
            )}
            {!arbitra && <p className="text-sm text-neutral-400">{t("enviarAyuda")}</p>}
            {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={onCerrar} className={secundario}>{t("cerrar")}</button>
              <button type="submit" disabled={ocupado} className={principal}>{arbitra ? t("guardar") : t("enviar")}</button>
            </div>
          </form>
        ) : (
          <>
            {partido.juegos.length > 0 && (
              <table className="w-full text-sm">
                <thead className="sr-only">
                  <tr>
                    <th>{t("pareja")}</th>
                    {partido.juegos.map((_, i) => <th key={i}>{t("juego", { n: i + 1 })}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {([["a", A], ["b", B]] as const).map(([lado, p]) => (
                    <tr key={lado} className={cn("border-b border-neutral-800 last:border-b-0", terminado && partido.ganador !== p?.id && "text-neutral-400")}>
                      <th scope="row" className="py-3 text-left font-semibold">{nombre(p)}</th>
                      {partido.juegos.map((j, i) => (
                        <td key={i} className="w-12 text-center text-lg font-bold tabular-nums">{j[lado]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
            {arbitra && terminado && gruposCerrados && <p className="text-sm text-neutral-400">{t("gruposCerrados")}</p>}
            <div className="flex gap-3">
              {rival ? (
                <>
                  {/* Pequeño y con pregunta: un toque por error no puede abrir una disputa */}
                  <button type="button" disabled={ocupado} onClick={() => setRechazando(true)} className="flex min-h-11 cursor-pointer items-center px-2 text-sm text-neutral-400 underline underline-offset-4 hover:text-neutral-200 disabled:opacity-60">{t("rechazar")}</button>
                  <button type="button" disabled={ocupado} onClick={() => responder("confirmar")} className={principal}>{t("confirmar")}</button>
                  {rechazando && (
                    <DialogoConfirmar
                      titulo={t("rechazarTitulo")}
                      texto={t("rechazarTexto")}
                      confirmar={t("siRechazar")}
                      cancelar={t("volver")}
                      ocupado={ocupado}
                      fallo={fallo}
                      onConfirmar={async () => {
                        setRechazando(false);
                        await responder("rechazar");
                      }}
                      onCerrar={() => setRechazando(false)}
                    />
                  )}
                </>
              ) : (
                <>
                  <button type="button" onClick={onCerrar} className={secundario}>{t("cerrar")}</button>
                  {arbitra && terminado && completo && !gruposCerrados && (
                    <button type="button" onClick={() => setCorrigiendo(true)} className={cn(secundario, "border-accent text-accent hover:bg-accent/10")}>{t("corregir")}</button>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {completo && !terminado && (organiza || arbitra) && (
          <div className="flex flex-col gap-3 border-t border-neutral-800 pt-4">
            {organiza && JUGABLE.slice(0, 2).includes(partido.estado) && (
              <label className="flex items-center justify-between gap-3 text-sm font-medium text-neutral-300">
                {t("mesaEtiqueta")}
                <select
                  aria-label={t("mesaEtiqueta")}
                  className="h-11 rounded-xl border border-neutral-700 bg-neutral-900 px-3 text-base text-neutral-50 focus:border-accent focus:outline-none"
                  disabled={ocupado}
                  value={partido.mesa ?? ""}
                  onChange={(e) => hacer(`${ruta}/mesa`, { method: "POST", body: { mesa: e.target.value ? Number(e.target.value) : null } })}
                >
                  <option value="">{t("mesaCola")}</option>
                  {torneo.mesas.map((m) => <option key={m.numero} value={m.numero}>{t("mesa", { mesa: m.numero })}</option>)}
                </select>
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              {[A!, B!].map((p) => (
                <button key={p.id} type="button" onClick={() => setAusente(p)} className="min-h-11 flex-1 cursor-pointer rounded-xl border border-neutral-700 px-3 py-2 text-sm font-semibold text-neutral-300 hover:bg-neutral-900">
                  {t("noPresentado", { nombre: p.nombre })}
                </button>
              ))}
            </div>
          </div>
        )}

        {ausente && (
          <DialogoConfirmar
            titulo={t("noPresentadoTitulo", { nombre: ausente.nombre })}
            texto={t("noPresentadoTexto")}
            confirmar={t("siNoPresentado")}
            cancelar={t("no")}
            ocupado={ocupado}
            fallo={fallo}
            onConfirmar={async () => (await hacer(`${ruta}/no-presentado`, { method: "POST", body: { parejaId: ausente.id } })) && onCerrar()}
            onCerrar={() => setAusente(null)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
