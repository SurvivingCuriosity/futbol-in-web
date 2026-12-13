"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useRouter } from "@/src/i18n/navigation";
import { queryClient } from "@/src/shared/client/queryClient";
import { cn } from "@/src/shared/utils/cn";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Stepper } from "@/src/shared/components/Stepper/Stepper";
import { Contador } from "../components/Contador";
import { pedir } from "../hooks/useTorneo";
import { CamposFormato, CamposParejas, Opcion } from "./CamposFormato";
import { SelectorSitio } from "./SelectorSitio";
import { aCuerpo, ajustar, Borrador, BORRADOR_INICIAL, Campo, errores, LIMITES, prever } from "./formulario";

const PASOS = ["torneo", "lugar", "parejas", "formato", "inscripcion", "resumen"] as const;
/** En qué paso del asistente vive cada campo que puede fallar */
const PASO_DE: Record<Campo, number> = { nombre: 0, fecha: 0, sitio: 1, password: 4 };
const ID_DE: Record<Campo, string> = { nombre: "torneo-nombre", fecha: "torneo-dia", sitio: "torneo-sitio", password: "torneo-password" };
const INSTAGRAM = "https://www.instagram.com/futbolinapp/";

const campo =
  "h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none";
const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";
const titulo = "mb-3 text-lg font-bold";

/**
 * Crear un torneo, paso a paso: un bloque de decisiones cada vez y un resumen
 * final antes de crearlo. Los pasos no se desmontan al cambiar, solo se ocultan,
 * para que no se pierda lo que cada uno tiene a medias.
 */
export function CrearTorneo({ puedeGrandes }: { puedeGrandes: boolean }) {
  const t = useTranslations("torneos.crear");
  const locale = useLocale();
  const router = useRouter();
  const { token } = useAuth();
  const [b, setB] = useState<Borrador>(BORRADOR_INICIAL);
  const [paso, setPaso] = useState(0);
  const [alcanzado, setAlcanzado] = useState(0);
  /** Los errores de un campo no se enseñan hasta que la persona intenta seguir */
  const [avisar, setAvisar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  /** Campo al que llevar el foco cuando algo falta: puede estar en otro paso */
  // Un objeto nuevo en cada aviso: así repetir el mismo campo vuelve a enfocarlo
  const [enfocar, setEnfocar] = useState<{ campo: Campo } | null>(null);
  useEffect(() => {
    if (enfocar) document.getElementById(ID_DE[enfocar.campo])?.focus();
  }, [enfocar]);

  const cambiar = (cambios: Partial<Borrador>) => setB((previo) => ajustar({ ...previo, ...cambios }));
  const fallos = errores(b);
  const error = (c: Campo, mensaje: string) =>
    avisar && fallos[c] ? <p className="mt-1.5 text-sm text-red-400">{mensaje}</p> : null;
  const conGrupos = b.formato === "grupos_eliminatoria";
  const ultimo = PASOS.length - 1;

  const ir = (destino: number) => {
    setPaso(destino);
    setAlcanzado((a) => Math.max(a, destino));
  };

  /** Avanza si al paso actual no le falta nada; si le falta, lo señala */
  const siguiente = () => {
    const pendiente = (Object.keys(fallos) as Campo[]).find((c) => PASO_DE[c] === paso);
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
      setPaso(PASO_DE[primero]);
      setEnfocar({ campo: primero });
      return;
    }
    setEnviando(true);
    setFallo(null);
    try {
      const { id } = await pedir<{ id: string }>("/torneos", { token, method: "POST", body: aCuerpo(b) });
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

  return (
    <form onSubmit={enviar} noValidate className="mx-auto w-full max-w-2xl p-3 md:p-6">
      <h1 className="text-2xl font-black text-accent md:text-3xl">{t("titulo")}</h1>
      <Stepper
        className="mt-5"
        nombre={t("pasosNombre")}
        pasos={PASOS.map((clave) => t(`pasos.${clave}`))}
        actual={paso}
        alcanzado={alcanzado}
        onIr={ir}
      />

      <div className="mt-6">
        <section hidden={paso !== 0}>
          <fieldset>
            <legend className={titulo}>{t("tipo")}</legend>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Opcion grupo="tipo" elegida={b.tipo === "bar"} onElegir={() => cambiar({ tipo: "bar", numMesas: Math.min(b.numMesas, LIMITES.MESAS_BAR) })} nombre={t("tipoBar")} texto={t("tipoBarTexto")} />
              <Opcion grupo="tipo" elegida={b.tipo === "grande"} onElegir={() => cambiar({ tipo: "grande" })} nombre={t("tipoGrande")} texto={t("tipoGrandeTexto")}
                disabled={!puedeGrandes}
                nota={
                  !puedeGrandes &&
                  t.rich("tipoGrandeCerrado", {
                    ig: (c) => (
                      <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="cursor-pointer font-semibold text-accent underline">
                        {c}
                      </a>
                    ),
                  })
                }
              />
            </div>
          </fieldset>
          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_12rem]">
            <div>
              <label htmlFor="torneo-nombre" className={etiqueta}>{t("nombre")}</label>
              <input id="torneo-nombre" className={campo} value={b.nombre} maxLength={60} placeholder={t("nombreEjemplo")} onChange={(e) => cambiar({ nombre: e.target.value })} />
              {error("nombre", t("errorNombre"))}
            </div>
            <div>
              <label htmlFor="torneo-dia" className={etiqueta}>{t("dia")}</label>
              {/* scheme-dark: el navegador pinta su icono de calendario y su desplegable en claro sobre oscuro */}
              <input id="torneo-dia" type="date" className={cn(campo, "scheme-dark")} value={b.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
              {error("fecha", t("errorFecha"))}
            </div>
          </div>
        </section>

        <section hidden={paso !== 1}>
          <SelectorSitio sitio={b.sitio} onChange={(sitio) => cambiar({ sitio })} error={error("sitio", t("errorSitio"))} />
          <h2 className={cn(titulo, "mt-8")}>{t("mesasTitulo")}</h2>
          <Contador nombre={t("mesas")} valor={b.numMesas} min={1} max={b.tipo === "bar" ? LIMITES.MESAS_BAR : 100} menos={t("menosMesas")} mas={t("masMesas")} onChange={(numMesas) => cambiar({ numMesas })} />
          <p className="text-sm text-neutral-400">{t("mesasAyuda")}</p>
        </section>

        <section hidden={paso !== 2}>
          <CamposParejas b={b} cambiar={cambiar} />
        </section>

        <section hidden={paso !== 3}>
          <CamposFormato b={b} cambiar={cambiar} />
          {b.parejasSabidas && (
            <section aria-labelledby="torneo-cuentas" className="mt-6 rounded-2xl border border-accent/30 bg-accent/5 p-4">
              <h2 id="torneo-cuentas" className="mb-2 text-sm font-semibold text-accent">{t("conParejas", { n: b.parejas })}</h2>
              <ul className="flex flex-col gap-1.5 text-sm text-neutral-300">{cuentas}</ul>
            </section>
          )}
        </section>

        <section hidden={paso !== 4}>
          <fieldset>
            <legend className={titulo}>{t("inscripcion")}</legend>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Opcion grupo="modo" elegida={b.modo === "contrasena"} onElegir={() => cambiar({ modo: "contrasena" })} nombre={t("conContrasena")} texto={t("conContrasenaTexto")} />
              <Opcion grupo="modo" elegida={b.modo === "manual"} onElegir={() => cambiar({ modo: "manual" })} nombre={t("manual")} texto={t("manualTexto")} />
            </div>
          </fieldset>
          {b.modo === "contrasena" && (
            <div className="mt-4">
              <label htmlFor="torneo-password" className={etiqueta}>{t("password")}</label>
              {/* Texto a la vista: es una contraseña para compartir en el bar, no un secreto personal */}
              <input id="torneo-password" className={campo} value={b.password} maxLength={40} autoComplete="off" onChange={(e) => cambiar({ password: e.target.value })} />
              {error("password", t("errorPassword"))}
            </div>
          )}
          <fieldset className="mt-8">
            <legend className={titulo}>{t("visibilidad")}</legend>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Opcion grupo="visibilidad" elegida={b.visibilidad === "publico"} onElegir={() => cambiar({ visibilidad: "publico" })} nombre={t("publico")} texto={t("publicoTexto")} />
              <Opcion grupo="visibilidad" elegida={b.visibilidad === "privado"} onElegir={() => cambiar({ visibilidad: "privado" })} nombre={t("privado")} texto={t("privadoTexto")} />
            </div>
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
                  {conGrupos && !b.parejasSabidas && <li>{t("resumenGruposAlEmpezar")}</li>}
                  {gruposSabidos && <li>{b.pasan === "todas" ? t("resumenGruposTodas", { grupos: b.numGrupos }) : t("resumenGruposPasan", { grupos: b.numGrupos, pasan: b.pasan })}</li>}
                  {conGrupos && <li>{t("resumenRonda", { ronda: t("partidosGrupo"), como: mejorDe(b.mejorDeGrupos), n: b.golesGrupos })}</li>}
                  <li>{t("resumenRonda", { ronda: t("partidosCuadro"), como: mejorDe(b.mejorDe), n: b.goles })}</li>
                  {b.rondasPropias && <li>{t("resumenRonda", { ronda: t("semifinales"), como: mejorDe(b.semifinal.mejorDe), n: b.semifinal.goles })}</li>}
                  {b.rondasPropias && <li>{t("resumenRonda", { ronda: t("final"), como: mejorDe(b.final.mejorDe), n: b.final.goles })}</li>}
                  {b.tercerPuesto && <li>{t("tercerPuesto")}</li>}
                </ul>
              </>
            ))}
            {dato(t("pasos.inscripcion"), (
              <>
                <span className="block">{t(b.modo === "contrasena" ? "conContrasena" : "manual")}</span>
                <span className="block text-sm text-neutral-400">{t("visibleEs", { quien: t(b.visibilidad === "publico" ? "publico" : "privado").toLowerCase() })}</span>
              </>
            ))}
          </dl>
          <p className="mt-3 text-sm text-neutral-400">{t("nota")}</p>
          {fallo && <p role="alert" className="mt-3 text-sm text-red-400">{fallo}</p>}
        </section>
      </div>

      <div className="mt-8 flex gap-3">
        {paso > 0 && (
          <button type="button" onClick={() => setPaso(paso - 1)} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
            {t("atras")}
          </button>
        )}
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
