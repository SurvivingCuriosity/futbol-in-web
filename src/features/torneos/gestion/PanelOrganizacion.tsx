"use client";

import { DialogoYaInscrito, YA_INSCRITO } from "../components/DialogoYaInscrito";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { ArrowDown, ArrowUp, Plus, Star, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { AvatarEquipo } from "@/src/features/equipos/AvatarEquipo";
import { Buscador } from "@/src/features/equipos/Buscador";
import { BuscadorJugador, Jugador } from "@/src/features/equipos/BuscadorJugador";
import { CLASE_DIALOGO, DialogoConfirmar } from "../components/DialogoConfirmar";
import { ParejaDTO, TorneoDTO } from "../types";
import { EmpezarTorneo } from "./EmpezarTorneo";
import { QrInscripcion } from "./QrInscripcion";
import { useAccion } from "./useAccion";

const campo =
  "h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none";
const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";
const icono =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-800 hover:text-neutral-50 disabled:cursor-default disabled:opacity-25 disabled:hover:bg-transparent";
const NOMBRE_MAX = 30;
/** Parejas que se enseñan sin desplegar: más empujan "Empezar torneo" fuera de la pantalla */
const VISIBLES = 6;
type Cuenta = Jugador | null;
const VACIA = { nombre: "", a: "", b: "", cuentaA: null as Cuenta, cuentaB: null as Cuenta };

type EquipoHallado = { id: string; nombre: string; color: string; fotoUrl: string | null; jugadores: { nombre: string }[] };

/**
 * Lo que hace quien organiza mientras el torneo está en inscripción: apuntar
 * parejas a mano, quitarlas, elegir las cabezas de serie y empezar el torneo.
 */
export function PanelOrganizacion({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.gestion");
  const { hacer, ocupado, fallo: motivo, codigo: rechazo, limpiarFallo } = useAccion(torneo.id, t("errorGenerico"));
  // Que alguien ya esté inscrito se avisa en un diálogo propio, no como un error del formulario
  const repetido = rechazo === YA_INSCRITO;
  const fallo = repetido ? null : motivo;
  const [categoria] = torneo.categorias;
  const [empezando, setEmpezando] = useState(false);
  const [anadiendo, setAnadiendo] = useState(false);
  const [viendoTodas, setViendoTodas] = useState(false);
  const [nueva, setNueva] = useState(VACIA);
  const [faltan, setFaltan] = useState(false);
  /** Nombre de la última pareja añadida, para confirmarlo dentro del diálogo */
  const [ultima, setUltima] = useState<string | null>(null);
  const abrirAnadir = (abierto: boolean) => {
    setAnadiendo(abierto);
    setUltima(null);
    setFaltan(false);
  };
  const [porQuitar, setPorQuitar] = useState<ParejaDTO | null>(null);
  const primeroRef = useRef<HTMLInputElement>(null);

  const activas = torneo.parejas.filter((p) => p.estado === "activa");
  const cabezas = activas.filter((p) => p.cabezaDeSerie !== null).sort((x, y) => x.cabezaDeSerie! - y.cabezaDeSerie!);
  const resto = activas.filter((p) => p.cabezaDeSerie === null);
  // Las solicitudes sin aceptar van aparte: ni cuentan ni ocupan plaza
  const pendientes = torneo.parejas.filter((p) => p.estado === "pendiente");
  const apuntadas = torneo.parejas.length - pendientes.length;
  const llenas = !!categoria.plazas && apuntadas >= categoria.plazas;
  const idSolicitudes = useId();

  /** Se manda la lista entera: así reordenar no deja dos parejas con el mismo número */
  const ponerCabezas = (lista: ParejaDTO[]) =>
    hacer("/cabezas-de-serie", { method: "PUT", body: { parejaIds: lista.map((p) => p.id) } });
  const mover = (i: number, a: number) => {
    const lista = [...cabezas];
    [lista[i], lista[a]] = [lista[a], lista[i]];
    return ponerCabezas(lista);
  };

  const anadirEquipo = async (equipo: EquipoHallado) => {
    if (await hacer("/parejas/equipo", { method: "POST", body: { equipoId: equipo.id } })) setUltima(equipo.nombre);
  };

  const anadir = async (e: React.FormEvent) => {
    e.preventDefault();
    // Cada jugador es una cuenta elegida de la lista o, si no, el nombre escrito
    const [a, b] = [nueva.cuentaA?.nombre ?? nueva.a.trim(), nueva.cuentaB?.nombre ?? nueva.b.trim()];
    setFaltan(!a || !b);
    if (!a || !b) return;
    const nombre = (nueva.nombre.trim() || t("y", { a, b })).slice(0, NOMBRE_MAX);
    const jugadores = [nueva.cuentaA ? { userId: nueva.cuentaA.id } : a, nueva.cuentaB ? { userId: nueva.cuentaB.id } : b];
    if (await hacer("/parejas/manual", { method: "POST", body: { nombre, jugadores } })) {
      // Listo para la siguiente: en la mesa de inscripción se apuntan varias seguidas
      setNueva(VACIA);
      setUltima(nombre);
      primeroRef.current?.focus();
    }
  };

  const fila = (p: ParejaDTO, puesto: number | null) => (
    <li key={p.id} className="flex items-center gap-1 border-b border-neutral-800 py-1.5 last:border-b-0">
      <span className={cn("w-7 shrink-0 text-center text-sm font-bold tabular-nums", puesto ? "text-accent" : "text-transparent")}>{puesto ?? ""}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{p.nombre}</span>
        {/* Si la pareja se llama como sus jugadores, repetirlos debajo no dice nada */}
        {p.nombre !== t("y", { a: p.jugadores[0]?.nombre ?? "", b: p.jugadores[1]?.nombre ?? "" }) && (
          <span className="block truncate text-sm text-neutral-400">{p.jugadores.map((j) => j.nombre).join(" / ")}</span>
        )}
      </span>
      {puesto !== null && (
        <>
          <button type="button" className={icono} disabled={ocupado || puesto === 1} aria-label={t("subir", { nombre: p.nombre })} onClick={() => mover(puesto - 1, puesto - 2)}>
            <ArrowUp aria-hidden="true" className="size-5" />
          </button>
          <button type="button" className={icono} disabled={ocupado || puesto === cabezas.length} aria-label={t("bajar", { nombre: p.nombre })} onClick={() => mover(puesto - 1, puesto)}>
            <ArrowDown aria-hidden="true" className="size-5" />
          </button>
        </>
      )}
      <button
        type="button"
        className={cn(icono, puesto !== null && "text-accent hover:text-accent")}
        disabled={ocupado}
        aria-pressed={puesto !== null}
        aria-label={t(puesto !== null ? "quitarCabeza" : "hacerCabeza", { nombre: p.nombre })}
        onClick={() => ponerCabezas(puesto !== null ? cabezas.filter((c) => c.id !== p.id) : [...cabezas, p])}
      >
        <Star aria-hidden="true" className="size-5" fill={puesto !== null ? "currentColor" : "none"} />
      </button>
      <button type="button" className={icono} disabled={ocupado} aria-label={t("quitar", { nombre: p.nombre })} onClick={() => setPorQuitar(p)}>
        <Trash2 aria-hidden="true" className="size-5" />
      </button>
    </li>
  );

  const filas = [...cabezas.map((p, i) => fila(p, i + 1)), ...resto.map((p) => fila(p, null))];

  return (
    <>
    <QrInscripcion torneo={torneo} enBoton className="shrink-0" />
    {/* relative: ancla lo oculto (sr-only) al panel y no a la página */}
    <section className="relative shrink-0 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">
          {categoria.plazas ? t("apuntadasDe", { n: apuntadas, plazas: categoria.plazas }) : t("apuntadas", { n: apuntadas })}
        </h2>
        {llenas ? (
          <p className="text-sm text-neutral-400">{t("plazasCompletas")}</p>
        ) : (
          (
            <button type="button" onClick={() => abrirAnadir(true)} className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-accent px-4 font-semibold text-accent hover:bg-accent/10">
              <Plus aria-hidden="true" className="size-5" />
              {t("anadir")}
            </button>
          )
        )}
      </div>

      {fallo && !empezando && !porQuitar && !anadiendo && !viendoTodas && <p role="alert" className="mt-3 text-sm text-red-400">{fallo}</p>}

      {pendientes.length > 0 && (
        <section aria-labelledby={idSolicitudes} className="mt-3 rounded-xl border border-accent/30 bg-accent/5 p-3">
          <h3 id={idSolicitudes} className="text-sm font-semibold text-accent">{t("solicitudes")}</h3>
          <ul>
            {pendientes.map((p) => (
              <li key={p.id} className="flex items-center gap-2 border-b border-neutral-800 py-1.5 last:border-b-0">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.nombre}</span>
                  <span className="block truncate text-sm text-neutral-400">{p.jugadores.map((j) => j.nombre).join(" / ")}</span>
                </span>
                <button type="button" disabled={ocupado} aria-label={t("aceptarA", { nombre: p.nombre })} onClick={() => hacer(`/parejas/${p.id}/aceptar`, { method: "POST" })} className="h-11 shrink-0 cursor-pointer rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
                  {t("aceptar")}
                </button>
                <button type="button" className={icono} disabled={ocupado} aria-label={t("rechazarA", { nombre: p.nombre })} onClick={() => setPorQuitar(p)}>
                  <X aria-hidden="true" className="size-5" />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-neutral-400">{t("solicitudesAyuda")}</p>
        </section>
      )}

      {activas.length > 0 && (
        <>
          <ul className="mt-3">{filas.slice(0, VISIBLES)}</ul>
          {filas.length > VISIBLES && (
            <button type="button" onClick={() => setViendoTodas(true)} className="mt-1 h-11 w-full cursor-pointer rounded-xl text-sm font-semibold text-accent hover:bg-accent/10">
              {t("verTodas", { n: filas.length })}
            </button>
          )}
          <p className="mt-2 text-xs text-neutral-500">{t("cabezasAyuda")}</p>
        </>
      )}

      <button
        type="button"
        disabled={activas.length < 2}
        onClick={() => setEmpezando(true)}
        className="mt-4 h-12 w-full cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t("empezar")}
      </button>
      {activas.length < 2 && <p className="mt-2 text-center text-sm text-neutral-400">{t("faltanParejas")}</p>}

      {/* Se cierra sola si con la última pareja se llenan las plazas */}
      <Dialog open={anadiendo && !llenas} onOpenChange={abrirAnadir}>
        <DialogContent showCloseButton={false} className="torneos max-h-[calc(100dvh-2rem)] overflow-y-auto border-neutral-800 bg-neutral-950 text-neutral-50">
          <DialogHeader>
            <DialogTitle>{t("anadir")}</DialogTitle>
            <DialogDescription>{t("anadirAyuda")}</DialogDescription>
          </DialogHeader>
          <Buscador<EquipoHallado>
            etiqueta={t("buscarEquipo")}
            placeholder={t("buscarEquipoPlaceholder")}
            clave="equipos-buscar"
            ruta={(q) => `/equipos/buscar?q=${encodeURIComponent(q)}`}
            idDe={(e) => e.id}
            pintar={(e) => (
              <>
                <AvatarEquipo nombre={e.nombre} color={e.color} fotoUrl={e.fotoUrl} className="size-8 text-sm" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{e.nombre}</span>
                  <span className="block truncate text-sm text-neutral-400">{e.jugadores.map((j) => j.nombre).join(" / ")}</span>
                </span>
              </>
            )}
            onElegir={anadirEquipo}
            sinResultados={t("sinEquipos")}
          />
          <p className="flex items-center gap-3 text-sm text-neutral-400 before:h-px before:flex-1 before:bg-neutral-800 after:h-px after:flex-1 after:bg-neutral-800">{t("oAMano")}</p>
          <form onSubmit={anadir} noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["a", "b"] as const).map((clave, i) => {
                const cuenta = clave === "a" ? "cuentaA" : "cuentaB";
                return (
                  <BuscadorJugador
                    key={clave}
                    etiqueta={t("jugador", { n: i + 1 })}
                    elegido={nueva[cuenta]}
                    onElegir={(j) => setNueva((n) => ({ ...n, [cuenta]: j, [clave]: "" }))}
                    texto={nueva[clave]}
                    onTexto={(texto) => setNueva((n) => ({ ...n, [clave]: texto }))}
                    inputRef={i === 0 ? primeroRef : undefined}
                  />
                );
              })}
            </div>
            <p className="mt-1.5 text-sm text-neutral-400">{t("cuentaAyuda")}</p>
            {faltan && <p className="mt-1.5 text-sm text-red-400">{t("faltanJugadores")}</p>}
            <div className="mt-3">
              <label htmlFor="pareja-nombre" className={etiqueta}>{t("nombrePareja")}</label>
              <input id="pareja-nombre" className={campo} maxLength={NOMBRE_MAX} autoComplete="off" value={nueva.nombre} onChange={(e) => setNueva({ ...nueva, nombre: e.target.value })} />
              <p className="mt-1.5 text-sm text-neutral-400">{t("nombreParejaAyuda")}</p>
            </div>
            {fallo && <p role="alert" className="mt-3 text-sm text-red-400">{fallo}</p>}
            {/* Confirma la que acaba de entrar: la lista queda detrás del diálogo */}
            <p role="status" className="mt-3 min-h-5 text-sm text-accent">{ultima && t("anadida", { nombre: ultima })}</p>
            <div className="mt-3 flex gap-3">
              <button type="button" onClick={() => abrirAnadir(false)} className="h-11 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
                {t("cerrar")}
              </button>
              <button type="submit" disabled={ocupado} className="h-11 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
                {t("anadirBoton")}
              </button>
            </div>
          </form>
          {/* Dentro del diálogo de añadir: así cerrarlo no cierra también el de debajo */}
          {repetido && motivo && <DialogoYaInscrito texto={motivo} onCerrar={limpiarFallo} />}
        </DialogContent>
      </Dialog>

      <Dialog open={viendoTodas && filas.length > VISIBLES} onOpenChange={setViendoTodas}>
        <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "flex max-h-[calc(100dvh-2rem)] flex-col")}>
          <DialogHeader>
            <DialogTitle>{t("apuntadas", { n: apuntadas })}</DialogTitle>
            <DialogDescription>{t("cabezasAyuda")}</DialogDescription>
          </DialogHeader>
          {fallo && !porQuitar && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
          <ul className="-mx-2 min-h-0 flex-1 overflow-y-auto px-2">{filas}</ul>
          <button type="button" onClick={() => setViendoTodas(false)} className="h-11 shrink-0 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
            {t("cerrar")}
          </button>
        </DialogContent>
      </Dialog>

      {porQuitar && (
        <DialogoConfirmar
          titulo={t("confirmarQuitar", { nombre: porQuitar.nombre })}
          texto={t("quitarTexto")}
          confirmar={t("siQuitar")}
          cancelar={t("no")}
          ocupado={ocupado}
          fallo={fallo}
          onConfirmar={async () => (await hacer(`/parejas/${porQuitar.id}`, { method: "DELETE" })) && setPorQuitar(null)}
          onCerrar={() => setPorQuitar(null)}
        />
      )}

      <Dialog open={empezando} onOpenChange={setEmpezando}>
        {/* torneos: el diálogo se pinta fuera de la sección y sin la clase perdería el acento morado.
            Sin la X de shadcn: su texto está fijo en inglés y ya hay Cancelar y Escape. */}
        <DialogContent showCloseButton={false} className="torneos max-h-[calc(100dvh-2rem)] overflow-y-auto border-neutral-800 bg-neutral-950 text-neutral-50">
          <EmpezarTorneo
            categoria={categoria}
            parejas={activas.length}
            ocupado={ocupado}
            fallo={fallo}
            onCancelar={() => setEmpezando(false)}
            onSortear={(cuerpo) => hacer("/sortear", { method: "POST", body: cuerpo })}
          />
        </DialogContent>
      </Dialog>
    </section>
    </>
  );
}
