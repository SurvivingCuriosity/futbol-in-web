"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useRouter } from "@/src/i18n/navigation";
import { queryClient } from "@/src/shared/client/queryClient";
import { cn } from "@/src/shared/utils/cn";
import { Beer, Globe, Link2, Trophy, Users, ImagePlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Stepper } from "@/src/shared/components/Stepper/Stepper";
import { Aviso } from "../components/Aviso";
import { Contador } from "../components/Contador";
import { pedir, subirCartel } from "../hooks/useTorneo";
import { CamposFormato, CamposParejas, Opcion, ParteFormato } from "./CamposFormato";
import { SelectorSitio } from "./SelectorSitio";
import { CamposInscripcion, claveResumen } from "./CamposInscripcion";
import { aCuerpo, ajustar, Borrador, BORRADOR_INICIAL, Campo, errores, LIMITES, prever } from "./formulario";

// Primero cómo se juega y al final cómo se llama, qué día y dónde: nombre, día y sitio van en una sola pantalla.
type Pantalla = "parejas" | ParteFormato | "visibilidad" | "inscripcion" | "torneo" | "resumen";
/** Los detalles del formato: las únicas pantallas con barra de pasos. Cuáles salen depende de lo elegido antes. */
const CON_BARRA: Pantalla[] = ["grupos", "eliminacion", "partidos"];
const DE_FORMATO: Pantalla[] = ["juego", ...CON_BARRA];
/** En qué pantalla del asistente vive cada campo que puede fallar */
const PASO_DE: Record<Campo, Pantalla> = { nombre: "torneo", fecha: "torneo", sitio: "torneo", password: "inscripcion" };
const ID_DE: Record<Campo, string> = { nombre: "torneo-nombre", fecha: "torneo-dia", sitio: "torneo-sitio", password: "torneo-password" };
const INSTAGRAM = "https://www.instagram.com/futbolinapp/";

const campo =
  "h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none";
const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";
const titulo = "mb-3 text-lg font-bold";
// Los botones van siempre abajo (mt-auto) y no se mueven al bajar por un paso largo (sticky). El menú inferior del móvil
// va fuera de la pantalla que se desplaza, así que "abajo" ya es justo encima de él.
const pie = "sticky bottom-0 z-10 -mx-3 -mb-3 mt-auto flex gap-3 border-t border-neutral-800 bg-neutral-950 p-3 md:-mx-6 md:-mb-6 md:px-6";

/**
 * Crear un torneo, paso a paso: un bloque de decisiones cada vez y un resumen
 * final antes de crearlo. Los pasos no se desmontan al cambiar, solo se ocultan,
 * para que no se pierda lo que cada uno tiene a medias.
 */
/** puedeGrandes sin definir = aún no se sabe: la tarjeta espera bloqueada, pero sin el aviso, para no enseñárselo a quien sí puede */
export function CrearTorneo({ puedeGrandes }: { puedeGrandes?: boolean }) {
  const t = useTranslations("torneos.crear");
  const locale = useLocale();
  const router = useRouter();
  const { token } = useAuth();
  const [b, setB] = useState<Borrador>(BORRADOR_INICIAL);
  /** Antes de los pasos se elige solo el tipo de torneo */
  const [empezado, setEmpezado] = useState(false);
  const [paso, setPaso] = useState(0);
  const [alcanzado, setAlcanzado] = useState(0);
  /** Los errores de un campo no se enseñan hasta que la persona intenta seguir */
  const [avisar, setAvisar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  // El cartel es opcional y es un fichero: se sube cuando el torneo ya existe
  const [cartel, setCartel] = useState<File | null>(null);
  const [vistaCartel, setVistaCartel] = useState<string | null>(null);
  useEffect(() => {
    if (!cartel) return setVistaCartel(null);
    const url = URL.createObjectURL(cartel);
    setVistaCartel(url);
    return () => URL.revokeObjectURL(url);
  }, [cartel]);
  const [fallo, setFallo] = useState<string | null>(null);
  /** Campo al que llevar el foco cuando algo falta: puede estar en otro paso */
  // Un objeto nuevo en cada aviso: así repetir el mismo campo vuelve a enfocarlo
  const [enfocar, setEnfocar] = useState<{ campo: Campo } | null>(null);
  useEffect(() => {
    if (enfocar) document.getElementById(ID_DE[enfocar.campo])?.focus();
  }, [enfocar]);

  const cambiar = (cambios: Partial<Borrador>) => {
    setB((previo) => ajustar({ ...previo, ...cambios }));
    // Otro formato son otras pantallas después: lo ya recorrido deja de valer
    if (cambios.formato) setAlcanzado(paso);
  };
  const fallos = errores(b);
  const error = (c: Campo, mensaje: string) =>
    avisar && fallos[c] ? <p className="mt-1.5 text-sm text-red-400">{mensaje}</p> : null;
  const conGrupos = b.formato === "grupos_eliminatoria";
  const PASOS: Pantalla[] = ["parejas", "juego", ...(conGrupos ? (["grupos"] as const) : []), "eliminacion", "partidos", "visibilidad", "inscripcion", "torneo", "resumen"];
  const pantalla = PASOS[paso];
  const ultimo = PASOS.length - 1;
  const parteFormato = DE_FORMATO.includes(pantalla) ? (pantalla as ParteFormato) : undefined;
  const conBarra = PASOS.filter((p) => CON_BARRA.includes(p));
  const primeroConBarra = PASOS.indexOf(conBarra[0]);

  const ir = (destino: number) => {
    setPaso(destino);
    setAlcanzado((a) => Math.max(a, destino));
  };

  /** Avanza si al paso actual no le falta nada; si le falta, lo señala */
  const siguiente = () => {
    const pendiente = (Object.keys(fallos) as Campo[]).find((c) => PASO_DE[c] === pantalla);
    setAvisar(!!pendiente);
    if (pendiente) setEnfocar({ campo: pendiente });
    else ir(paso + 1);
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    // Intro en un campo de un paso intermedio: seguir, no crear el torneo a medias
    if (paso < ultimo) return siguiente();
    const [primero] = Object.keys(fallos) as Campo[];
    if (primero) {
      setAvisar(true);
      setPaso(PASOS.indexOf(PASO_DE[primero]));
      setEnfocar({ campo: primero });
      return;
    }
    setEnviando(true);
    setFallo(null);
    try {
      const { id } = await pedir<{ id: string }>("/torneos", { token, method: "POST", body: aCuerpo(b) });
      // shortcut: si el cartel falla, el torneo queda creado sin él y sin aviso; se sube desde sus ajustes. Avisar si pasa a menudo.
      if (cartel) await subirCartel(id, cartel, token).catch(() => undefined);
      queryClient.invalidateQueries({ queryKey: ["torneos-mios"] });
      router.push(`/app/torneos/${id}`);
    } catch (err) {
      setFallo(err instanceof Error && err.message !== "Error" ? err.message : t("errorGenerico"));
      setEnviando(false);
    }
  };

  const mejorDe = (n: number) => t("aMejorDe", { mejorDe: n });
  /** Con las parejas sabidas: cómo quedan los grupos y cuántos partidos salen */
  const p = prever(b, b.parejas, b.numGrupos);
  const gruposSabidos = b.parejasSabidas && conGrupos;
  const cuentas = (
    <>
      {p.grupos && (
        <li>
          {p.grupos.tamano === p.grupos.tamanoMin
            ? t("resumenGrupos", { cuantos: p.grupos.cuantos, tamano: p.grupos.tamano })
            : t("resumenGruposDesiguales", { cuantos: p.grupos.cuantos, min: p.grupos.tamanoMin, max: p.grupos.tamano })}
        </li>
      )}
      <li>{t("cuadroDe", { n: p.cuadro })}</li>
      <li className="font-semibold text-neutral-50">
        {p.grupos ? t("resumenPartidosFases", { grupos: p.partidosGrupos, cuadro: p.partidosCuadro }) : t("resumenPartidos", { n: p.partidosCuadro })}
      </li>
    </>
  );
  const dia = b.fecha
    ? new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${b.fecha}T12:00:00Z`))
    : "";
  const sitio = b.sitio?.nombre.trim()
    ? [b.sitio.nombre.trim(), b.sitio.tipo === "bar" ? b.sitio.ciudad : b.sitio.direccion].filter(Boolean).join(" · ")
    : "";
  const dato = (nombre: string, valor: React.ReactNode) => (
    <div className="flex flex-col gap-0.5 border-b border-neutral-800 py-3 last:border-b-0 sm:flex-row sm:gap-4">
      <dt className="shrink-0 text-sm text-neutral-400 sm:w-36">{nombre}</dt>
      <dd className="min-w-0 text-neutral-100">{valor}</dd>
    </div>
  );

  const sinAcceso = b.tipo === "grande" && !puedeGrandes;
  if (!empezado) {
    return (
      // key: sin ella React reutiliza el botón "Atrás" como "Comenzar" en pleno clic, y el navegador envía el formulario y vuelve a entrar
      <form
        key="tipo"
        onSubmit={(e) => {
          e.preventDefault();
          if (!sinAcceso) setEmpezado(true);
        }}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col p-3 md:p-6"
      >
        <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
        <fieldset className="mt-6">
          <legend className={titulo}>{t("tipo")}</legend>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Opcion grupo="tipo" elegida={b.tipo === "bar"} onElegir={() => cambiar({ tipo: "bar" })} nombre={t("tipoBar")} texto={t("tipoBarTexto")} delante={<Beer aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
            <Opcion grupo="tipo" elegida={b.tipo === "grande"} onElegir={() => cambiar({ tipo: "grande" })} disabled={!puedeGrandes} nombre={t("tipoGrande")} texto={t("tipoGrandeTexto")} delante={<Trophy aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
          </div>
        </fieldset>
        {puedeGrandes === false && (
          <p className="mb-8 mt-4 rounded-xl border border-neutral-700 bg-neutral-900 p-4 text-sm text-neutral-300">
            {t.rich("tipoGrandeCerrado", {
              ig: (c) => (
                <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="cursor-pointer font-semibold text-accent underline">
                  {c}
                </a>
              ),
            })}
          </p>
        )}
        <div className={pie}>
        <button type="submit" disabled={sinAcceso} className="h-12 w-full cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-50">
          {t("comenzar")}
        </button>
        </div>
      </form>
    );
  }

  return (
    <form key="pasos" onSubmit={enviar} noValidate className="mx-auto flex w-full max-w-2xl flex-1 flex-col p-3 md:p-6">
      <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
      {conBarra.includes(pantalla) && (
        <Stepper
          className="mt-5"
          nombre={t("pasosNombre")}
          pasos={conBarra.map((clave) => t(`pasos.${clave}`))}
          actual={paso - primeroConBarra}
          alcanzado={alcanzado - primeroConBarra}
          onIr={(i) => ir(i + primeroConBarra)}
        />
      )}

      {/* flex-1: lo que venga después queda abajo, pegado a los botones */}
      <div className="mt-6 flex-1 pb-8">
        <section hidden={pantalla !== "torneo"}>
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <div className="min-w-0">
              <label htmlFor="torneo-nombre" className={etiqueta}>{t("nombre")}</label>
              <input id="torneo-nombre" className={campo} value={b.nombre} maxLength={60} placeholder={t("nombreEjemplo")} onChange={(e) => cambiar({ nombre: e.target.value })} />
              {error("nombre", t("errorNombre"))}
            </div>
            {/* min-w-0 y appearance-none: en iOS el campo de fecha trae un ancho mínimo propio y se salía de la pantalla */}
            <div className="min-w-0">
              <label htmlFor="torneo-dia" className={etiqueta}>{t("dia")}</label>
              {/* scheme-dark: el navegador pinta su icono de calendario y su desplegable en claro sobre oscuro */}
              <input id="torneo-dia" type="date" className={cn(campo, "block min-w-0 max-w-full appearance-none scheme-dark")} value={b.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
              {error("fecha", t("errorFecha"))}
            </div>
          </div>
          <div className="mt-4">
            <p className={etiqueta}>{t("cartel")}</p>
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local del fichero elegido */}
              {vistaCartel && <img src={vistaCartel} alt="" className="h-20 w-15 rounded-lg object-cover" />}
              {/* relative: ancla el input oculto a la etiqueta */}
              <label className="relative flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10">
                <ImagePlus aria-hidden="true" className="size-5" />
                {t(cartel ? "cambiarCartel" : "subirCartel")}
                <input type="file" accept="image/*" className="sr-only" aria-label={t(cartel ? "cambiarCartel" : "subirCartel")} onChange={(e) => {
                    setCartel(e.target.files?.[0] ?? cartel);
                    // Sin vaciarlo, tras quitar el cartel no se puede volver a elegir la misma foto
                    e.target.value = "";
                  }}
                />
              </label>
              {cartel && (
                <button type="button" className="h-11 px-2 text-sm font-semibold text-neutral-400 hover:text-neutral-200" onClick={() => setCartel(null)}>
                  {t("quitarCartel")}
                </button>
              )}
            </div>
            <p className="mt-1.5 text-sm text-neutral-400">{t("cartelAyuda")}</p>
          </div>
        </section>

        <section hidden={pantalla !== "torneo"} className="mt-8">
          <SelectorSitio sitio={b.sitio} onChange={(sitio) => cambiar({ sitio })} error={error("sitio", t("errorSitio"))} />
          <h2 className={cn(titulo, "mt-8")}>{t("mesasTitulo")}</h2>
          <Contador nombre={t("mesas")} valor={b.numMesas} min={1} max={LIMITES.MESAS} menos={t("menosMesas")} mas={t("masMesas")} onChange={(numMesas) => cambiar({ numMesas })} />
          <p className="text-sm text-neutral-400">{t("mesasAyuda")}</p>
        </section>

        <section hidden={pantalla !== "parejas"}>
          <CamposParejas b={b} cambiar={cambiar} />
        </section>

        <section hidden={!parteFormato}>
          {parteFormato && <CamposFormato b={b} cambiar={cambiar} parte={parteFormato} />}
          {b.parejasSabidas && (
            <section aria-labelledby="torneo-cuentas" className="mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-4">
              <h2 id="torneo-cuentas" className="mb-2 text-sm font-semibold text-accent">{t("conParejas", { n: b.parejas })}</h2>
              <ul className="flex flex-col gap-1.5 text-sm text-neutral-300">{cuentas}</ul>
            </section>
          )}
        </section>

        <section hidden={pantalla !== "visibilidad"}>
          <fieldset>
            <legend className={titulo}>{t("visibilidad")}</legend>
            <div className="flex flex-col gap-3">
              <Opcion grupo="visibilidad" elegida={b.visibilidad === "publico"} onElegir={() => cambiar({ visibilidad: "publico" })} nombre={t("publico")} texto={t("publicoTexto")} delante={<Globe aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
              <Opcion grupo="visibilidad" elegida={b.visibilidad === "privado"} onElegir={() => cambiar({ visibilidad: "privado" })} nombre={t("privado")} texto={t("privadoTexto")} delante={<Link2 aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
              <Opcion grupo="visibilidad" elegida={b.visibilidad === "participantes"} onElegir={() => cambiar({ visibilidad: "participantes" })} nombre={t("participantes")} texto={t("participantesTexto")} delante={<Users aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
            </div>
          </fieldset>
        </section>

        <section hidden={pantalla !== "inscripcion"}>
          <fieldset>
            <legend className={titulo}>{t("inscripcion")}</legend>
            <p className="-mt-2 mb-3 text-sm text-neutral-400">{t("inscripcionAyuda")}</p>
            <CamposInscripcion
              visibilidad={b.visibilidad}
              modos={b.modos}
              onModos={(modos) => cambiar({ modos })}
              contrasena={
                <div className="mt-3">
                  <label htmlFor="torneo-password" className={etiqueta}>{t("password")}</label>
                  {/* Texto a la vista: es una contraseña para compartir en el bar, no un secreto personal */}
                  <input id="torneo-password" className={campo} value={b.password} maxLength={40} autoComplete="off" onChange={(e) => cambiar({ password: e.target.value })} />
                  {error("password", t("errorPassword"))}
                </div>
              }
            />
          </fieldset>
        </section>

        <section hidden={paso !== ultimo} aria-labelledby="torneo-resumen">
          <h2 id="torneo-resumen" className={titulo}>{t("resumen")}</h2>
          <dl className="rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4">
            {dato(t("pasos.torneo"), (
              <>
                <span className="block font-semibold">{b.nombre.trim()}</span>
                <span className="block text-sm text-neutral-400">{[t(b.tipo === "bar" ? "tipoBar" : "tipoGrande"), dia].filter(Boolean).join(" · ")}</span>
              </>
            ))}
            {dato(t("pasos.lugar"), (
              <>
                <span className="block">{sitio || t("sinSitio")}</span>
                <span className="block text-sm text-neutral-400">{t("resumenMesas", { n: b.numMesas })}</span>
              </>
            ))}
            {dato(t("pasos.parejas"), b.parejasSabidas ? t("resumenPlazas", { n: b.parejas }) : t("resumenSinPlazas"))}
            {dato(t("pasos.formato"), (
              <>
                <span className="block">{t(conGrupos ? "grupos" : "eliminatoria")}</span>
                <ul className="mt-0.5 flex flex-col gap-0.5 text-sm text-neutral-400">
                  <li>{t(b.eliminacion === "doble" ? "dobleKo" : "koDirecto")}</li>
                  {conGrupos && !b.parejasSabidas && <li>{t("resumenGruposAlEmpezar")}</li>}
                  {gruposSabidos && <li>{b.pasan === "todas" ? t("resumenGruposTodas", { grupos: b.numGrupos }) : t("resumenGruposPasan", { grupos: b.numGrupos, pasan: b.pasan })}</li>}
                  {conGrupos && <li>{t("resumenRonda", { ronda: t("partidosGrupo"), como: mejorDe(b.mejorDeGrupos), n: b.golesGrupos })}</li>}
                  <li>{t("resumenRonda", { ronda: t("partidosCuadro"), como: mejorDe(b.mejorDe), n: b.goles })}</li>
                  {b.semifinalPropia && <li>{t("resumenRonda", { ronda: t("semifinales"), como: mejorDe(b.semifinal.mejorDe), n: b.semifinal.goles })}</li>}
                  {b.finalPropia && <li>{t("resumenRonda", { ronda: t("final"), como: mejorDe(b.final.mejorDe), n: b.final.goles })}</li>}
                  {b.tercerPuesto && b.eliminacion === "simple" && <li>{t("tercerPuesto")}</li>}
                  {b.eliminacion === "doble" && conGrupos && b.repesca && <li>{t("repescaPregunta")} {t("repescaBajan")}</li>}
                </ul>
              </>
            ))}
            {dato(t("pasos.inscripcion"), (
              <>
                <span className="block">{t(claveResumen(b.modos))}</span>
                <span className="block text-sm text-neutral-400">{t("visibleEs", { quien: b.visibilidad === "participantes" ? t("participantesQuien") : t(b.visibilidad).toLowerCase() })}</span>
              </>
            ))}
          </dl>
          <p className="mt-3 text-sm text-neutral-400">{t("nota")}</p>
          {fallo && <p role="alert" className="mt-3 text-sm text-red-400">{fallo}</p>}
        </section>
      </div>

      {pantalla === "grupos" && !b.parejasSabidas && (
        <div className="mb-3">
          <Aviso>{t("gruposAlEmpezar")}</Aviso>
        </div>
      )}
      <div className={pie}>
        {/* Desde el primer paso se vuelve a elegir el tipo de torneo, sin perder lo escrito */}
        <button type="button" onClick={() => (paso > 0 ? setPaso(paso - 1) : setEmpezado(false))} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
          {t("atras")}
        </button>
        {/* Los dos envían el formulario: así Intro en cualquier campo hace lo mismo que el botón del paso */}
        {paso < ultimo ? (
          <button type="submit" className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90">
            {t("siguiente", { que: t(`pasos.${PASOS[paso + 1]}`).toLowerCase() })}
          </button>
        ) : (
          <button type="submit" disabled={enviando} className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
            {enviando ? t("creando") : t("crear")}
          </button>
        )}
      </div>
    </form>
  );
}
