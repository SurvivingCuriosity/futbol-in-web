"use client";

import { cn } from "@/src/shared/utils/cn";
import { CircleHelp, Lock, Trophy } from "lucide-react";
import { useTranslations } from "next-intl";
import { Aviso } from "../components/Aviso";
import { Contador } from "../components/Contador";
import { ControlesGrupos } from "../components/ControlesGrupos";
import { Borrador, LIMITES, prever, Ronda } from "./formulario";
import { IconoCuadro, IconoCuadroDoble, IconoGrupos } from "./IconosFormato";

const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";
const titulo = "mb-3 text-lg font-bold";
// Mismo hueco para los dos dibujos, aunque el de doble KO sea más ancho: así el texto de las dos tarjetas empieza a la par
const dibujoEliminacion = "h-10 w-[76px]";

type OpcionProps = {
  grupo: string;
  elegida: boolean;
  onElegir: () => void;
  nombre: string;
  texto?: string;
  disabled?: boolean;
  /** Línea pequeña al pie de la tarjeta, p. ej. por qué está bloqueada */
  nota?: React.ReactNode;
  /** Dibujo al pie de la tarjeta */
  icono?: React.ReactNode;
  /** Dibujo a la izquierda, en fila con el texto */
  delante?: React.ReactNode;
  /** Casilla en vez de opción única: se pueden marcar varias del grupo */
  varias?: boolean;
  /** Texto más pequeño, para tarjetas estrechas que van de tres en fila */
  compacta?: boolean;
};

/** Una opción de un grupo excluyente, como tarjeta entera pulsable */
export function Opcion({ grupo, elegida, onElegir, nombre, texto, disabled, nota, icono, delante, compacta, varias }: OpcionProps) {
  return (
    <label
      className={cn(
        // relative: el input oculto (sr-only, position absolute) se ancla a la tarjeta y no a la página
        "relative flex flex-1 cursor-pointer flex-col rounded-xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-accent",
        elegida ? "border-accent bg-accent/10" : "border-neutral-700 bg-neutral-900",
        disabled && "cursor-not-allowed",
        delante && "flex-row items-center gap-4",
        // Menos relleno para que el texto de una tarjeta estrecha quepa en una línea
        compacta && "p-3"
      )}
    >
      <input type={varias ? "checkbox" : "radio"} name={grupo} checked={elegida} onChange={onElegir} disabled={disabled} className="sr-only" />
      {delante && <span className={cn("shrink-0", elegida ? "text-accent" : "text-neutral-500")}>{delante}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
      {/* Bloqueada: se apagan el nombre y el texto, no la nota, que es lo que hay que leer */}
      <span className={cn("font-semibold", disabled && "opacity-50")}>{nombre}</span>
      {texto && <span className={cn("mt-1 text-neutral-400", compacta ? "text-xs" : "text-sm", disabled && "opacity-50")}>{texto}</span>}
      {nota && <span className="mt-2 text-xs text-neutral-400">{nota}</span>}
      {/* En las tarjetas estrechas el dibujo va fijo abajo a la derecha, aunque el texto de cada una ocupe distinto */}
      {icono && <span className={cn("flex items-center", compacta ? "mt-auto gap-1 self-end pt-3" : "mt-3 gap-2", elegida ? "text-accent" : "text-neutral-500")}>{icono}</span>}
      </span>
    </label>
  );
}

/** Una copa por partido que hay que ganar: 1 a partido único, 2 al mejor de 3, 3 al mejor de 5 */
const Copas = ({ n }: { n: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Trophy key={i} aria-hidden="true" className="size-6" strokeWidth={1.5} />
    ))}
  </>
);

type FilaRondaProps = {
  grupo: string;
  nombre: string;
  ronda: Ronda;
  onChange: (ronda: Ronda) => void;
  menos: string;
  mas: string;
};

/** Una ronda del cuadro en una línea: a cuántos partidos y a cuántos goles */
function FilaRonda({ grupo, nombre, ronda, onChange, menos, mas }: FilaRondaProps) {
  const t = useTranslations("torneos.crear");
  return (
    <fieldset className="border-b border-neutral-800 py-3 last:border-b-0">
      <legend className="float-left mb-2 w-full font-semibold">{nombre}</legend>
      <div className="clear-both flex rounded-xl border border-neutral-700 bg-neutral-900 p-1">
        {([1, 3, 5] as const).map((n) => (
          <label
            key={n}
            className={cn(
              "relative flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent",
              ronda.mejorDe === n ? "bg-accent font-semibold text-accent-foreground" : "text-neutral-300 hover:bg-neutral-800"
            )}
          >
            <input type="radio" name={grupo} checked={ronda.mejorDe === n} onChange={() => onChange({ ...ronda, mejorDe: n })} className="sr-only" />
            {t(`mejorDe${n}`)}
          </label>
        ))}
      </div>
      <Contador nombre={t("golesAntes")} despues={t("golesDespues")} valor={ronda.goles} min={1} max={LIMITES.GOLES} menos={menos} mas={mas} onChange={(goles) => onChange({ ...ronda, goles })} />
    </fieldset>
  );
}

type CamposProps = { b: Borrador; cambiar: (cambio: Partial<Borrador>) => void };
/** Las decisiones del formato; al crear un torneo se pregunta una por pantalla */
export const PARTES_FORMATO = ["juego", "grupos", "eliminacion", "partidos"] as const;
export type ParteFormato = (typeof PARTES_FORMATO)[number];

/** Si el número de parejas está cerrado y cuántas son. Lo usan crear el torneo y cambiar su formato. */
export function CamposParejas({ b, cambiar }: CamposProps) {
  const t = useTranslations("torneos.crear");
  return (
    <>
      <fieldset>
        <legend className={titulo}>{t("parejasPregunta")}</legend>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Opcion grupo="parejasSabidas" elegida={!b.parejasSabidas} onElegir={() => cambiar({ parejasSabidas: false })} nombre={t("parejasNoSe")} texto={t("parejasNoSeTexto")} delante={<CircleHelp aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
          <Opcion grupo="parejasSabidas" elegida={b.parejasSabidas} onElegir={() => cambiar({ parejasSabidas: true })} nombre={t("parejasSe")} texto={t("parejasSeTexto")} delante={<Lock aria-hidden="true" className="size-10" strokeWidth={1.5} />} />
        </div>
      </fieldset>
      {b.parejasSabidas && (
        <div className="mt-4">
          <Contador nombre={t("parejas")} valor={b.parejas} min={2} max={b.tipo === "bar" ? LIMITES.PAREJAS_BAR : LIMITES.PAREJAS} menos={t("menosParejas")} mas={t("masParejas")} onChange={(parejas) => cambiar({ parejas })} />
        </div>
      )}
    </>
  );
}

/** Cómo se juega: eliminatoria o grupos, a cuántos goles y partidos, rondas finales y tercer puesto */
export function CamposFormato({ b, cambiar, parte }: CamposProps & { /** Solo esa decisión; sin valor, todas seguidas */ parte?: ParteFormato }) {
  const ver = (p: ParteFormato) => !parte || parte === p;
  const t = useTranslations("torneos.crear");
  const conGrupos = b.formato === "grupos_eliminatoria";
  const gruposSabidos = b.parejasSabidas && conGrupos;
  const doble = b.eliminacion === "doble";
  /** Con las parejas sabidas, cuántos partidos salen con cada forma de eliminar: es lo que más pesa al elegir */
  const partidosCon = (eliminacion: Borrador["eliminacion"]) => {
    if (!b.parejasSabidas) return undefined;
    const p = prever({ ...b, eliminacion }, b.parejas, b.numGrupos);
    return t("partidosCon", { parejas: b.parejas, n: p.partidosGrupos + p.partidosCuadro });
  };
  return (
    <>
      {ver("juego") && (<>
      <fieldset>
        <legend className={titulo}>{t("formato")}</legend>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Opcion grupo="formato" elegida={!conGrupos} onElegir={() => cambiar({ formato: "eliminatoria" })} nombre={t("eliminatoria")} texto={t("eliminatoriaTexto")} icono={<IconoCuadro className="h-10" />} />
          <Opcion grupo="formato" elegida={conGrupos} onElegir={() => cambiar({ formato: "grupos_eliminatoria" })} nombre={t("grupos")}
            texto={t("gruposTexto")}
            icono={
              <>
                <IconoGrupos className="h-10" />
                <span aria-hidden="true" className="text-xl font-bold">+</span>
                <IconoCuadro className="h-10" />
              </>
            }
          />
        </div>
      </fieldset>
      </>)}
      {ver("grupos") && conGrupos && (<>
      <div className={parte ? undefined : "mt-4"}>
        {/* Al crear el torneo este aviso va abajo, pegado a los botones: lo pinta el asistente */}
        {!b.parejasSabidas && !parte && <Aviso>{t("gruposAlEmpezar")}</Aviso>}
        {gruposSabidos && <ControlesGrupos parejas={b.parejas} numGrupos={b.numGrupos} pasan={b.pasan} onChange={cambiar} />}
      </div>
      {conGrupos && (
        <fieldset className="mt-4">
          <legend className={etiqueta}>{t("partidosGrupo")}</legend>
          <div className="flex flex-col gap-2 sm:flex-row">
            {([1, 3, 5] as const).map((n) => (
              <Opcion key={n} grupo="mejorDeGrupos" elegida={b.mejorDeGrupos === n} onElegir={() => cambiar({ mejorDeGrupos: n })} nombre={t(`mejorDe${n}`)} texto={n > 1 ? t("ganaGrupo", { n: (n + 1) / 2 }) : undefined} icono={<Copas n={(n + 1) / 2} />} compacta />
            ))}
          </div>
          <Contador nombre={t("golesAntes")} despues={t("golesDespues")} valor={b.golesGrupos} min={1} max={LIMITES.GOLES} menos={t("menosGolesGrupos")} mas={t("masGolesGrupos")} onChange={(golesGrupos) => cambiar({ golesGrupos })} />
        </fieldset>
      )}
      </>)}
      {ver("eliminacion") && (<>
      <fieldset className={parte ? undefined : "mt-6"}>
        <legend className={titulo}>{t("eliminacion")}</legend>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Opcion grupo="eliminacion" elegida={!doble} onElegir={() => cambiar({ eliminacion: "simple" })} nombre={t("koDirecto")} texto={t("koDirectoTexto")} nota={partidosCon("simple")} delante={<IconoCuadro className={dibujoEliminacion} />} />
          <Opcion grupo="eliminacion" elegida={doble} onElegir={() => cambiar({ eliminacion: "doble" })} nombre={t("dobleKo")} texto={t("dobleKoTexto")} nota={partidosCon("doble")} delante={<IconoCuadroDoble className={dibujoEliminacion} />} />
        </div>
        {doble && <p className="mt-2 text-sm text-neutral-400">{t("finalDoble")}</p>}
      </fieldset>
      {/* Si pasan todas, no queda nadie a quien repescar */}
      {doble && conGrupos && !(b.parejasSabidas && b.pasan === "todas") && (
        <fieldset className="mt-4">
          <legend className={etiqueta}>{t("repescaPregunta")}</legend>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Opcion grupo="repesca" elegida={!b.repesca} onElegir={() => cambiar({ repesca: false })} nombre={t("repescaFuera")} texto={t("repescaFueraTexto")} compacta />
            <Opcion grupo="repesca" elegida={b.repesca} onElegir={() => cambiar({ repesca: true })} nombre={t("repescaBajan")} texto={t("repescaBajanTexto")} compacta />
          </div>
        </fieldset>
      )}
      </>)}
      {ver("partidos") && (<>
      <fieldset className="mt-4">
        <legend className={etiqueta}>{t("partidosCuadro")}</legend>
        <div className="flex flex-col gap-2 sm:flex-row">
          {([1, 3, 5] as const).map((n) => (
            <Opcion key={n} grupo="mejorDe" elegida={b.mejorDe === n} onElegir={() => cambiar({ mejorDe: n })} nombre={t(`mejorDe${n}`)} texto={n > 1 ? t("pasaCuadro", { n: (n + 1) / 2 }) : undefined} icono={<Copas n={(n + 1) / 2} />} compacta />
          ))}
        </div>
      </fieldset>
      <div className="mt-4">
        <Contador nombre={t("golesAntes")} despues={t("golesDespues")} valor={b.goles} min={1} max={LIMITES.GOLES} menos={t("menosGoles")} mas={t("masGoles")} onChange={(goles) => cambiar({ goles })} />
      </div>
      {/* Una casilla por ronda: al marcarla arranca con lo mismo que el resto del cuadro y solo se toca lo que cambia */}
      <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="size-5 accent-(--accent)" checked={b.semifinalPropia} onChange={(e) => cambiar({ semifinalPropia: e.target.checked, semifinal: { goles: b.goles, mejorDe: b.mejorDe } })} />
        {t("semifinalPropia")}
      </label>
      {b.semifinalPropia && (
        <div className="mt-2 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-1">
          <FilaRonda grupo="semifinal" nombre={t("semifinales")} ronda={b.semifinal} onChange={(semifinal) => cambiar({ semifinal })} menos={t("menosGolesSemis")} mas={t("masGolesSemis")} />
          {!doble && <p className="border-t border-neutral-800 py-3 text-sm text-neutral-400">{t("tercerComoSemis")}</p>}
        </div>
      )}
      <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" className="size-5 accent-(--accent)" checked={b.finalPropia} onChange={(e) => cambiar({ finalPropia: e.target.checked, final: { goles: b.goles, mejorDe: b.mejorDe } })} />
        {t("finalPropia")}
      </label>
      {b.finalPropia && (
        <div className="mt-2 rounded-2xl border border-neutral-800 bg-neutral-900/50 px-4 py-1">
          <FilaRonda grupo="final" nombre={t("final")} ronda={b.final} onChange={(final) => cambiar({ final })} menos={t("menosGolesFinal")} mas={t("masGolesFinal")} />
        </div>
      )}
      {doble ? (
        <p className="mt-4 text-sm text-neutral-400">{t("terceroDoble")}</p>
      ) : (
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" className="size-5 accent-(--accent)" checked={b.tercerPuesto} onChange={(e) => cambiar({ tercerPuesto: e.target.checked })} />
          {t("tercerPuesto")}
        </label>
      )}
      </>)}
    </>
  );
}
