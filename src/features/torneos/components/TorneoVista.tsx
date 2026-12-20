"use client";

import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { CategoriaDTO, ParejaDTO, PartidoDTO, TorneoDTO } from "../types";
import { AbrirCuadro } from "../gestion/AbrirCuadro";
import { AjustesTorneo } from "../gestion/AjustesTorneo";
import { MesaControl } from "../gestion/MesaControl";
import { useAccion } from "../gestion/useAccion";
import { DialogoConfirmar } from "./DialogoConfirmar";
import { colorDeEstado, EstadoLed } from "./EstadoLed";
import { MiResultado, Podio } from "./FinalTorneo";
import { QrCode, UserMinus } from "lucide-react";
import { PanelOrganizacion } from "../gestion/PanelOrganizacion";
import { Acceso, Inscripcion } from "../inscripcion/Inscripcion";
import { ReclamarPlaza } from "../inscripcion/ReclamarPlaza";
import { DialogoPlazas } from "../gestion/DialogoPlazas";
import { HistorialTorneo } from "../gestion/HistorialTorneo";
import { DialogoPartido } from "../partido/DialogoPartido";
import { TarjetasPaso } from "../partido/TarjetasPaso";
import { Aviso } from "./Aviso";
import { Cuadro } from "./Cuadro";
import { CuadroRondas } from "./CuadroRondas";
import { TarjetaPartido } from "./TarjetaPartido";

type Pestana = "inicio" | "control" | "cuadro" | "grupos" | "partidos" | "parejas" | "ajustes" | "historial";
/** auto = por rondas en el móvil y cuadro completo en pantallas anchas */
type VistaCuadro = "auto" | "rondas" | "completo";
const CUADROS = ["ganadores", "perdedores", "final"] as const;

type Props = {
  torneo: TorneoDTO;
  onPartido?: (partido: PartidoDTO) => void;
  /** Partido que se abre al llegar, p. ej. desde un aviso de inicio */
  partidoInicial?: string;
  /** Código de una plaza sin cuenta que trae el enlace o el QR: abre el diálogo para vincularla */
  plazaInicial?: string;
  /** El código del enlace y el del QR de inscripción con los que se llegó */
  acceso?: Acceso;
};

const Punto = ({ color }: { color: string | null }) => (
  <span
    aria-hidden="true"
    className="size-2.5 shrink-0 rounded-full bg-neutral-700"
    style={color ? { backgroundColor: color } : undefined}
  />
);

/** Un torneo tal como lo ve cualquiera: cuadro, grupos, partidos y parejas */
export function TorneoVista({ torneo, onPartido, partidoInicial, plazaInicial, acceso }: Props) {
  const t = useTranslations("torneos");
  const locale = useLocale();
  // shortcut: se muestra la primera categoría; el selector llega con los torneos grandes
  const categoria: CategoriaDTO | undefined = torneo.categorias[0];
  const organiza = torneo.miRol === "creador" || torneo.miRol === "organizador";
  // Tocar un partido abre su ficha, salvo que quien use la vista quiera otra cosa
  const [abiertoId, setAbiertoId] = useState<string | null>(partidoInicial ?? null);
  const abrir = onPartido ?? ((p: PartidoDTO) => setAbiertoId(p.id));
  const abierto = torneo.partidos.find((p) => p.id === abiertoId);
  const deGrupos = torneo.partidos.filter((p) => p.fase === "grupos");
  const gruposJugados = categoria?.fase === "grupos" && deGrupos.length > 0 && deGrupos.every((p) => p.estado === "finalizado");
  const parejas = useMemo(
    () => new Map<string, ParejaDTO>(torneo.parejas.map((p) => [p.id, p])),
    [torneo.parejas]
  );
  const delCuadro = torneo.partidos.filter((p) => p.fase === "cuadro");
  const hayGrupos = !!categoria?.grupos.length;

  const [pestana, setPestana] = useState<Pestana | null>(null);
  const [vistaCuadro, setVistaCuadro] = useState<VistaCuadro>("auto");
  // Doble eliminación: se ve un cuadro cada vez, y se entra por el primero con algo por jugar
  const esDoble = delCuadro.some((p) => p.cuadro);
  const [cuadroElegido, setCuadroElegido] = useState<(typeof CUADROS)[number] | null>(null);
  const cuadroVisto =
    cuadroElegido ?? CUADROS.find((c) => delCuadro.some((p) => p.cuadro === c && p.estado !== "finalizado")) ?? "final";
  // Con los grupos en juego, lo que interesa al entrar es la clasificación
  // Quien lleva el torneo entra directo a las mesas mientras se juega
  const controla = torneo.estado === "en_curso" && ["creador", "organizador", "arbitro"].includes(torneo.miRol ?? "");
  // Los demás entran por Inicio: ahí está qué torneo es y lo que les toca hacer
  const actual = pestana ?? (controla ? "control" : "inicio");
  const { hacer, ocupado, fallo } = useAccion(torneo.id, t("gestion.errorGenerico"));
  const [porRetirar, setPorRetirar] = useState<ParejaDTO | null>(null);
  // El id y no la pareja: al vincular una cuenta el torneo se vuelve a pedir y el diálogo debe ver lo nuevo
  const [cuentasDe, setCuentasDe] = useState<string | null>(null);
  const parejaCuentas = cuentasDe ? parejas.get(cuentasDe) : undefined;
  const pestanas: Pestana[] = ["inicio", ...(controla ? (["control"] as const) : []), "cuadro", ...(hayGrupos ? (["grupos"] as const) : []), "partidos", "parejas", ...(organiza ? (["ajustes", "historial"] as const) : [])];

  const estado =
    torneo.estado === "inscripcion"
      ? torneo.inscripcionAbierta ? "inscripcion" : "inscripcionCerrada"
      : torneo.estado === "en_curso" && torneo.pausado ? "pausado" : torneo.estado;


  const fecha = new Intl.DateTimeFormat(locale, {
    weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid",
  })
    .format(new Date(torneo.fecha))
    .replace(/^./, (c) => c.toUpperCase());

  const opcionVista = (valor: VistaCuadro, activa: boolean, texto: string) => (
    <button
      type="button"
      aria-pressed={activa}
      onClick={() => setVistaCuadro(valor)}
      className={cn(
        "h-10 flex-1 cursor-pointer whitespace-nowrap rounded-[9px] px-4 text-sm",
        activa ? "bg-neutral-50 font-semibold text-neutral-950" : "text-neutral-300"
      )}
    >
      {texto}
    </button>
  );
  const props = { partidos: esDoble ? delCuadro.filter((p) => p.cuadro === cuadroVisto) : delCuadro, parejas, miParejaId: torneo.miParejaId, onPartido: abrir };

  const led = <EstadoLed color={colorDeEstado(estado)}>{t(`estado.${estado}`)}</EstadoLed>;
  const cabecera = (
      <header className="flow-root shrink-0">
        {torneo.cartelUrl && (
          <a href={torneo.cartelUrl} target="_blank" rel="noreferrer" className="float-left mr-3 block">
            {/* eslint-disable-next-line @next/next/no-img-element -- dirección firmada y temporal del almacenamiento */}
            <img src={torneo.cartelUrl} alt={t("cartelDe", { nombre: torneo.nombre })} className="h-24 w-[4.5rem] rounded-lg object-cover md:h-32 md:w-24" />
          </a>
        )}
        {/* Con pestañas el título de la página es la barra de arriba; sin ellas (torneo restringido), este */}
        {torneo.restringido ? (
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black text-primary md:text-3xl">{torneo.nombre}</h1>
            {led}
          </div>
        ) : (
          <p className="text-2xl font-black text-primary md:text-3xl">{torneo.nombre}</p>
        )}
        {torneo.estado === "cancelado" && <p role="status" className="mt-1 text-sm text-red-400">{t("canceladoAviso")}</p>}
        <p className="mt-1 text-sm text-neutral-400">
          {fecha}
          {(torneo.spot?.nombre ?? torneo.lugar?.nombre) && ` · ${torneo.spot?.nombre ?? torneo.lugar?.nombre}`}
          {!torneo.restringido && ` · ${t("resumen", { parejas: torneo.parejas.filter((p) => p.estado !== "pendiente").length, mesas: torneo.mesas.length })}`}
          {categoria && ` · ${t(`formato.${categoria.formato}`)}`}
        </p>
      </header>
  );

  // Con el enlace a un torneo solo para participantes: lo justo para apuntarse o reclamar una plaza
  if (torneo.restringido) {
    return (
      <div className="torneos mx-auto flex min-h-full w-full max-w-6xl flex-col gap-4 p-3 md:p-6">
        {cabecera}
        <Aviso>{t("privadoAviso")}</Aviso>
        <Inscripcion torneo={torneo} acceso={acceso} />
        <ReclamarPlaza torneo={torneo} codigoInicial={plazaInicial} />
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col gap-4 p-3 md:p-6">
      {/* Lo justo para saber dónde se está: el resto de la presentación vive en la pestaña Inicio */}
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h1 className="min-w-0 truncate text-lg font-extrabold text-primary">{torneo.nombre}</h1>
        {led}
      </div>
      {/* key: cada partido abre con su propio marcador */}
      {abierto && <DialogoPartido key={abierto.id} torneo={torneo} partido={abierto} onCerrar={() => setAbiertoId(null)} />}

      <div role="tablist" className="flex shrink-0 gap-1 overflow-x-auto border-b border-neutral-800">
        {pestanas.map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={p === actual}
            onClick={() => setPestana(p)}
            className={cn(
              "h-11 shrink-0 cursor-pointer border-b-[3px] px-4 text-sm",
              p === actual
                ? "border-primary font-semibold text-neutral-50"
                : "border-transparent text-neutral-400 hover:text-neutral-100"
            )}
          >
            {t(`pestanas.${p}`)}
          </button>
        ))}
      </div>

      {actual === "inicio" && (
        <div className="flex flex-col gap-4">
          {cabecera}
          <TarjetasPaso avisos={torneo.misAvisos ?? []} onResultado={(id) => abrir(torneo.partidos.find((p) => p.id === id)!)} />
          <MiResultado torneo={torneo} />
          <Podio torneo={torneo} />
          <Inscripcion torneo={torneo} acceso={acceso} />
          <ReclamarPlaza torneo={torneo} codigoInicial={plazaInicial} />
          {organiza && categoria?.fase === "inscripcion" && <PanelOrganizacion torneo={torneo} />}
          {organiza && gruposJugados && <AbrirCuadro torneoId={torneo.id} />}
        </div>
      )}

      {actual === "cuadro" &&
        (delCuadro.length === 0 ? (
          <p className="shrink-0 p-8 text-center text-neutral-400">
            {t(categoria?.fase === "grupos" ? "cuadro.sinCuadro" : "cuadro.sinSorteo")}
          </p>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {esDoble && (
              <div role="group" aria-label={t("cuadro.cual")} className="flex self-start rounded-xl border border-neutral-800 bg-neutral-900 p-[3px]">
                {CUADROS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={c === cuadroVisto}
                    onClick={() => setCuadroElegido(c)}
                    className={cn(
                      "h-10 flex-1 cursor-pointer whitespace-nowrap rounded-[9px] px-4 text-sm",
                      c === cuadroVisto ? "bg-primary font-semibold text-neutral-950" : "text-neutral-300"
                    )}
                  >
                    {t(`cuadro.${c}`)}
                  </button>
                ))}
              </div>
            )}
            <div
              role="group"
              aria-label={t("cuadro.vista")}
              className="flex self-start rounded-xl border border-neutral-800 bg-neutral-900 p-[3px]"
            >
              {/* En "auto" se marca la que se está viendo en cada tamaño de pantalla */}
              <span className="contents md:hidden">
                {opcionVista("rondas", vistaCuadro !== "completo", t("cuadro.porRondas"))}
                {opcionVista("completo", vistaCuadro === "completo", t("cuadro.completo"))}
              </span>
              <span className="hidden md:contents">
                {opcionVista("rondas", vistaCuadro === "rondas", t("cuadro.porRondas"))}
                {opcionVista("completo", vistaCuadro !== "rondas", t("cuadro.completo"))}
              </span>
            </div>
            <div className={cn("overflow-y-auto", vistaCuadro === "auto" && "md:hidden", vistaCuadro === "completo" && "hidden")}>
              <CuadroRondas key={cuadroVisto} {...props} />
            </div>
            <div
              className={cn(
                "min-h-[65svh] flex-1 flex-col gap-2",
                vistaCuadro === "auto" && "hidden md:flex",
                vistaCuadro === "rondas" ? "hidden" : vistaCuadro === "completo" && "flex"
              )}
            >
              <div className="flex min-h-0 flex-1">
                <Cuadro key={cuadroVisto} {...props} />
              </div>
              <p className="text-xs text-neutral-400">{t("cuadro.ayuda")}</p>
            </div>
          </div>
        ))}

      {actual === "grupos" && categoria && (
        <div className="grid min-h-[50svh] flex-1 content-start gap-4 overflow-y-auto md:grid-cols-2">
          {categoria.grupos.map((g, n) => (
            <section key={n} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
              <h2 className="mb-2 font-bold">{t("grupos.grupo", { letra: String.fromCharCode(65 + n) })}</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-neutral-400">
                    <th className="py-1 font-medium">{t("grupos.pareja")}</th>
                    <th className="w-8 text-center font-medium"><abbr title={t("grupos.jugadosLargo")}>{t("grupos.jugados")}</abbr></th>
                    <th className="w-8 text-center font-medium"><abbr title={t("grupos.ganadosLargo")}>{t("grupos.ganados")}</abbr></th>
                    <th className="w-8 text-center font-medium"><abbr title={t("grupos.perdidosLargo")}>{t("grupos.perdidos")}</abbr></th>
                    <th className="w-16 text-right font-medium">{t("grupos.goles")}</th>
                  </tr>
                </thead>
                <tbody>
                  {g.tabla.map((f, i) => (
                    <tr
                      key={f.pareja}
                      // La línea verde separa a las que pasan al cuadro
                      className={cn("border-t border-neutral-800", i === (categoria.pasan ?? 0) && "border-t-2 border-t-primary")}
                    >
                      <td className="flex items-center gap-2 py-2">
                        <Punto color={parejas.get(f.pareja)?.color ?? null} />
                        <span className={cn("truncate", f.pareja === torneo.miParejaId && "font-semibold")}>
                          {parejas.get(f.pareja)?.nombre}
                        </span>
                      </td>
                      <td className="text-center tabular-nums">{f.jugados}</td>
                      <td className="text-center font-bold tabular-nums">{f.ganados}</td>
                      <td className="text-center tabular-nums">{f.perdidos}</td>
                      <td className="text-right tabular-nums">{f.golesFavor}-{f.golesContra}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      )}

      {actual === "partidos" &&
        (torneo.partidos.length === 0 ? (
          <p className="shrink-0 p-8 text-center text-neutral-400">{t("partido.sinPartidos")}</p>
        ) : (
          <ul className="grid min-h-[50svh] flex-1 content-start gap-3 overflow-y-auto md:grid-cols-2 lg:grid-cols-3">
            {torneo.partidos
              .filter((p) => p.parejaA && p.parejaB)
              .map((p) => (
                <li key={p.id}>
                  <TarjetaPartido
                    partido={p}
                    parejas={parejas}
                    miParejaId={torneo.miParejaId}
                    onClick={() => abrir(p)}
                  />
                </li>
              ))}
          </ul>
        ))}

      {actual === "ajustes" && organiza && <AjustesTorneo torneo={torneo} />}
      {actual === "historial" && organiza && <HistorialTorneo torneo={torneo} />}
      {parejaCuentas && <DialogoPlazas torneo={torneo} pareja={parejaCuentas} onCerrar={() => setCuentasDe(null)} />}
      {actual === "control" && controla && <MesaControl torneo={torneo} onPartido={abrir} />}
      {porRetirar && (
        <DialogoConfirmar
          titulo={t("control.retirarTitulo", { nombre: porRetirar.nombre })}
          texto={t("control.retirarTexto")}
          confirmar={t("control.siRetirar")}
          cancelar={t("gestion.no")}
          ocupado={ocupado}
          fallo={fallo}
          onConfirmar={async () => (await hacer(`/parejas/${porRetirar.id}`, { method: "DELETE" })) && setPorRetirar(null)}
          onCerrar={() => setPorRetirar(null)}
        />
      )}

      {actual === "parejas" &&
        (torneo.parejas.length === 0 ? (
          <p className="shrink-0 p-8 text-center text-neutral-400">{t("parejas.sinParejas")}</p>
        ) : (
          <ul className="grid min-h-[50svh] flex-1 content-start gap-2 overflow-y-auto md:grid-cols-2">
            {torneo.parejas.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-3">
                <Punto color={p.color} />
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate font-semibold", p.estado === "retirada" && "text-neutral-400 line-through")}>
                    {p.nombre}
                  </p>
                  <p className="truncate text-sm text-neutral-400">{p.jugadores.map((j) => j.nombre).join(" · ")}</p>
                </div>
                <span className="shrink-0 text-xs text-neutral-400">
                  {p.puestoFinal
                    ? t("parejas.puesto", { puesto: p.puestoFinal })
                    : p.estado === "retirada"
                      ? t("parejas.retirada")
                      : p.estado === "pendiente"
                        ? t("parejas.pendiente")
                        : p.cabezaDeSerie && t("parejas.cabezaDeSerie", { numero: p.cabezaDeSerie })}
                </span>
                {organiza && !p.equipoId && (
                  <button type="button" aria-label={t("plazas.abrir", { nombre: p.nombre })} onClick={() => setCuentasDe(p.id)} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-800 hover:text-neutral-50">
                    <QrCode aria-hidden="true" className="size-5" />
                  </button>
                )}
                {organiza && torneo.estado === "en_curso" && p.estado === "activa" && (
                  <button type="button" aria-label={t("control.retirar", { nombre: p.nombre })} onClick={() => setPorRetirar(p)} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-800 hover:text-neutral-50">
                    <UserMinus aria-hidden="true" className="size-5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
