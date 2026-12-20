"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { API_URL } from "@/src/config";
import { queryClient } from "@/src/shared/client/queryClient";
import { cn } from "@/src/shared/utils/cn";
import { useRouter } from "@/src/i18n/navigation";
import { BuscadorJugador, Jugador } from "@/src/features/equipos/BuscadorJugador";
import { Check, Copy, ImagePlus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { CLASE_DIALOGO, DialogoConfirmar } from "../components/DialogoConfirmar";
import { CamposFormato, CamposParejas } from "../crear/CamposFormato";
import { CamposInscripcion } from "../crear/CamposInscripcion";
import { ajustar, Borrador, BORRADOR_INICIAL, borradorDeCategoria, categoriaDe, LIMITES } from "../crear/formulario";
import { TorneoDTO } from "../types";
import { DeshacerSorteo } from "./DeshacerSorteo";
import { enlaceTorneo } from "./enlaces";
import { QrInscripcion } from "./QrInscripcion";
import { useAccion, useCambios } from "./useAccion";

const bloque = "rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4";
const campo = "h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none";
const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";
const principal = "h-11 cursor-pointer rounded-xl bg-accent px-5 font-semibold text-accent-foreground hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-40";
const secundario = "flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-accent px-4 text-sm font-semibold text-accent hover:bg-accent/10 disabled:opacity-60";
const PASSWORD_MIN = 4;


/** Lo que quien organiza toca pocas veces: datos, inscripción, compartir, cartel y deshacer el sorteo */
export function AjustesTorneo({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.ajustes");
  const generico = useTranslations("torneos.gestion")("errorGenerico");
  const { token } = useAuth();
  // Cada bloque lleva su propio estado: el fallo de uno no debe salir en otro
  const datos = useAccion(torneo.id, generico);
  const inscripcion = useAccion(torneo.id, generico);

  const inicial = { nombre: torneo.nombre, fecha: torneo.fecha.slice(0, 10), numMesas: String(torneo.mesas.length), visibilidad: torneo.visibilidad };
  const [form, setForm] = useState(inicial);
  const [guardado, setGuardado] = useState(false);
  const cambiar = (cambio: Partial<typeof form>) => {
    setGuardado(false);
    setForm({ ...form, ...cambio });
  };
  const mesas = Number(form.numMesas);
  const cambios = {
    ...(form.nombre.trim() !== torneo.nombre && { nombre: form.nombre.trim() }),
    ...(form.fecha !== inicial.fecha && { fecha: `${form.fecha}T12:00:00.000Z` }),
    ...(mesas !== torneo.mesas.length && { numMesas: mesas }),
    ...(form.visibilidad !== torneo.visibilidad && { visibilidad: form.visibilidad }),
  };
  const valido = form.nombre.trim().length >= 3 && !!form.fecha && Number.isInteger(mesas) && mesas >= 1;
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valido || !Object.keys(cambios).length) return;
    setGuardado(await datos.hacer("", { method: "PATCH", body: cambios }));
  };

  const [password, setPassword] = useState("");
  const [aviso, setAviso] = useState<"corta" | "cambiada" | null>(null);
  const cambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < PASSWORD_MIN) return setAviso("corta");
    setAviso(null);
    if (await inscripcion.hacer("", { method: "PATCH", body: { password } })) {
      setPassword("");
      setAviso("cambiada");
    }
  };

  const [modos, setModos] = useState(torneo.modosInscripcion);
  const [clave, setClave] = useState("");
  const [claveCorta, setClaveCorta] = useState(false);
  const modosCambiados = modos.join() !== torneo.modosInscripcion.join();
  const pideClave = modos.includes("contrasena") && !torneo.modosInscripcion.includes("contrasena");
  const guardarModos = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pideClave && clave.length < PASSWORD_MIN) return setClaveCorta(true);
    setClaveCorta(false);
    if (await inscripcion.hacer("", { method: "PATCH", body: { inscripcion: { modos, ...(pideClave && { password: clave }) } } })) setClave("");
  };

  const [copiado, setCopiado] = useState(false);
  const enlace = enlaceTorneo(torneo);
  const copiar = async () => {
    await navigator.clipboard?.writeText(enlace);
    setCopiado(true);
  };

  const [subiendo, setSubiendo] = useState(false);
  const [falloCartel, setFalloCartel] = useState<string | null>(null);
  const etiquetaCartel = subiendo ? t("subiendo") : t(torneo.cartelUrl ? "cambiarCartel" : "subirCartel");
  // Es un fichero: se guarda nada más elegirlo
  const subir = async (fichero?: File) => {
    if (!fichero) return;
    setSubiendo(true);
    setFalloCartel(null);
    const cuerpo = new FormData();
    cuerpo.append("file", fichero);
    try {
      const res = await fetch(`${API_URL}/torneos/${torneo.id}/cartel`, { method: "PUT", body: cuerpo, headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message);
      await queryClient.invalidateQueries({ queryKey: ["torneo"] });
    } catch (err) {
      setFalloCartel((err instanceof Error && err.message) || generico);
    } finally {
      setSubiendo(false);
    }
  };

  const enInscripcion = torneo.estado === "inscripcion";
  const empezado = torneo.estado === "en_curso";
  const jugado = torneo.partidos.some((p) => p.terminadoEn || p.juegos.length);

  return (
    <div className="grid min-h-[50svh] flex-1 content-start gap-4 md:grid-cols-2">
      <section aria-labelledby="ajustes-compartir" className={bloque}>
        <h2 id="ajustes-compartir" className="font-bold">{t("compartir")}</h2>
        <p className="mt-1 text-sm text-neutral-400">
          {/* Solo con QR (o a mano), este enlace no apunta a nadie: decirlo evita confundirlo con el QR para apuntarse */}
          {t(torneo.modosInscripcion.some((m) => m !== "qr" && m !== "manual") ? "compartirAyuda" : "compartirAyudaSeguir")}
          {enInscripcion && torneo.modosInscripcion.includes("contrasena") && ` ${t("compartirPassword")}`}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <div className="rounded-xl bg-white p-2">
            <QRCodeSVG value={enlace} size={128} role="img" aria-label={t("qrAlt", { nombre: torneo.nombre })} />
          </div>
          <div className="min-w-0 flex-1 basis-48">
            <p className="break-all text-sm text-neutral-300">{enlace}</p>
            <button type="button" onClick={copiar} className={cn(secundario, "mt-2")}>
              {copiado ? <Check aria-hidden="true" className="size-5" /> : <Copy aria-hidden="true" className="size-5" />}
              {t(copiado ? "copiado" : "copiar")}
            </button>
          </div>
        </div>
      </section>

      {enInscripcion && (
        <section aria-labelledby="ajustes-inscripcion" className={bloque}>
          <h2 id="ajustes-inscripcion" className="font-bold">{t("inscripcion")}</h2>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 flex-1 basis-48 text-sm text-neutral-400">{t(torneo.inscripcionAbierta ? "inscripcionAbierta" : "inscripcionCerrada")}</p>
            <button type="button" disabled={inscripcion.ocupado} onClick={() => inscripcion.hacer("", { method: "PATCH", body: { inscripcionAbierta: !torneo.inscripcionAbierta } })} className={secundario}>
              {t(torneo.inscripcionAbierta ? "cerrar" : "abrir")}
            </button>
          </div>
          <form onSubmit={guardarModos} noValidate className="mt-4 border-t border-neutral-800 pt-4">
            <fieldset>
              <legend className={etiqueta}>{t("modos")}</legend>
              <CamposInscripcion
                visibilidad={torneo.visibilidad}
                modos={modos}
                onModos={setModos}
                contrasena={
                  // Al añadir la contraseña como forma de apuntarse hay que decir cuál
                  pideClave && (
                    <div className="mt-3">
                      <label htmlFor="ajustes-clave-modos" className={etiqueta}>{t("passwordModos")}</label>
                      {/* Texto a la vista: la contraseña del torneo se dice en voz alta en el bar */}
                      <input id="ajustes-clave-modos" type="text" autoComplete="off" maxLength={40} className={campo} value={clave} onChange={(e) => { setClaveCorta(false); setClave(e.target.value); }} />
                      {claveCorta && <p className="mt-1.5 text-sm text-red-400">{t("passwordCorta")}</p>}
                    </div>
                  )
                }
              />
            </fieldset>
            {modosCambiados && <button type="submit" disabled={inscripcion.ocupado} className={cn(secundario, "mt-3")}>{t("guardarModos")}</button>}
          </form>
          <QrInscripcion torneo={torneo} enBoton className="mt-4 border-t border-neutral-800 pt-4" />
          {torneo.modosInscripcion.includes("contrasena") && (
            <form onSubmit={cambiarPassword} noValidate className="mt-4 border-t border-neutral-800 pt-4">
              <label htmlFor="ajustes-password" className={etiqueta}>{t("nuevaPassword")}</label>
              <div className="flex flex-wrap gap-2">
                {/* Texto a la vista: la contraseña del torneo se dice en voz alta en el bar */}
                <input id="ajustes-password" type="text" autoComplete="off" maxLength={40} className={cn(campo, "min-w-0 flex-1 basis-40")} value={password} onChange={(e) => { setAviso(null); setPassword(e.target.value); }} />
                <button type="submit" disabled={inscripcion.ocupado} className={secundario}>{t("cambiarPassword")}</button>
              </div>
              {aviso === "corta" && <p className="mt-1.5 text-sm text-red-400">{t("passwordCorta")}</p>}
              {aviso === "cambiada" && <p role="status" className="mt-1.5 text-sm text-accent">{t("passwordCambiada")}</p>}
            </form>
          )}
          {inscripcion.fallo && <p role="alert" className="mt-2 text-sm text-red-400">{inscripcion.fallo}</p>}
        </section>
      )}

      {enInscripcion && <Formato torneo={torneo} />}

      <section aria-labelledby="ajustes-datos" className={bloque}>
        <h2 id="ajustes-datos" className="font-bold">{t("datos")}</h2>
        <form onSubmit={guardar} noValidate className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="ajustes-nombre" className={etiqueta}>{t("nombre")}</label>
            <input id="ajustes-nombre" className={campo} maxLength={60} autoComplete="off" value={form.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ajustes-dia" className={etiqueta}>{t("dia")}</label>
            <input id="ajustes-dia" type="date" className={cn(campo, "scheme-dark")} value={form.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} />
          </div>
          <div>
            <label htmlFor="ajustes-mesas" className={etiqueta}>{t("futbolines")}</label>
            <input id="ajustes-mesas" type="number" inputMode="numeric" min={1} max={LIMITES.MESAS} className={campo} value={form.numMesas} onChange={(e) => cambiar({ numMesas: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ajustes-visibilidad" className={etiqueta}>{t("quienLoVe")}</label>
            <select id="ajustes-visibilidad" className={campo} value={form.visibilidad} onChange={(e) => cambiar({ visibilidad: e.target.value as TorneoDTO["visibilidad"] })}>
              <option value="publico">{t("publico")}</option>
              <option value="privado">{t("privado")}</option>
              <option value="participantes">{t("participantes")}</option>
            </select>
          </div>
          {datos.fallo && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{datos.fallo}</p>}
          <div className="flex items-center gap-3 sm:col-span-2">
            <button type="submit" disabled={datos.ocupado || !Object.keys(cambios).length} className={principal}>{t("guardar")}</button>
            {guardado && <p role="status" className="text-sm text-accent">{t("guardado")}</p>}
          </div>
        </form>
      </section>

      <section aria-labelledby="ajustes-cartel" className={bloque}>
        <h2 id="ajustes-cartel" className="font-bold">{t("cartel")}</h2>
        <p className="mt-1 text-sm text-neutral-400">{t("cartelAyuda")}</p>
        <div className="mt-3 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- dirección firmada y temporal del almacenamiento */}
          {torneo.cartelUrl && <img src={torneo.cartelUrl} alt="" className="h-28 w-20 rounded-lg object-cover" />}
          {/* relative: ancla el input oculto a la etiqueta */}
          <label className={cn(secundario, "relative has-disabled:opacity-60")}>
            <ImagePlus aria-hidden="true" className="size-5" />
            {etiquetaCartel}
            <input type="file" accept="image/*" className="sr-only" aria-label={etiquetaCartel} disabled={subiendo} onChange={(e) => subir(e.target.files?.[0])} />
          </label>
        </div>
        {falloCartel && <p role="alert" className="mt-2 text-sm text-red-400">{falloCartel}</p>}
      </section>

      {torneo.miRol === "creador" && <Colaboradores torneo={torneo} />}

      {empezado && (
        <section aria-labelledby="ajustes-sorteo" className={bloque}>
          <h2 id="ajustes-sorteo" className="font-bold">{t("sorteo")}</h2>
          {jugado ? (
            <p className="mt-1 text-sm text-neutral-400">{t("sinDeshacer")}</p>
          ) : (
            <>
              <p className="mb-3 mt-1 text-sm text-neutral-400">{t("deshacerAyuda")}</p>
              <DeshacerSorteo torneoId={torneo.id} />
            </>
          )}
        </section>
      )}

      {torneo.miRol === "creador" && <Eliminar torneo={torneo} />}
    </div>
  );
}

/** Colaboradores que admite un torneo de bar (TORNEOS.BAR.MAX_COLABORADORES en la API) */
const MAX_COLABORADORES_BAR = 1;

/** Quién ayuda a llevar el torneo y con qué permisos; solo lo gestiona quien lo creó */
function Colaboradores({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.ajustes");
  const { hacer, ocupado, fallo } = useAccion(torneo.id, useTranslations("torneos.gestion")("errorGenerico"));
  const [jugador, setJugador] = useState<Jugador | null>(null);
  const [rol, setRol] = useState<"arbitro" | "organizador">("arbitro");
  const lista = torneo.colaboradores ?? [];
  const lleno = torneo.tipo === "bar" && lista.length >= MAX_COLABORADORES_BAR;

  const anadir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jugador) return;
    if (await hacer("/colaboradores", { method: "POST", body: { username: jugador.nombre, rol } })) setJugador(null);
  };

  return (
    <section aria-labelledby="ajustes-colaboradores" className={bloque}>
      <h2 id="ajustes-colaboradores" className="font-bold">{t("colaboradores")}</h2>
      <p className="mt-1 text-sm text-neutral-400">{t("colaboradoresAyuda")}</p>
      {lista.length > 0 && (
        <ul className="mt-3">
          {lista.map((c) => (
            <li key={c.userId} className="flex items-center gap-3 border-b border-neutral-800 py-1.5 last:border-b-0">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{c.nombre}</span>
                <span className="block text-sm text-neutral-400">{t(c.rol)}</span>
              </span>
              <button type="button" disabled={ocupado} aria-label={t("quitarColaborador", { nombre: c.nombre })} onClick={() => hacer(`/colaboradores/${c.userId}`, { method: "DELETE" })} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-neutral-400 hover:bg-neutral-800 hover:text-neutral-50 disabled:opacity-40">
                <Trash2 aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {lleno ? (
        <p className="mt-2 text-sm text-neutral-400">{t("limiteBar")}</p>
      ) : (
        <form onSubmit={anadir} noValidate className="mt-3 flex flex-col gap-3">
          <BuscadorJugador etiqueta={t("jugador")} elegido={jugador} onElegir={setJugador} />
          <div>
            <label htmlFor="ajustes-rol" className={etiqueta}>{t("rol")}</label>
            <select id="ajustes-rol" className={campo} value={rol} onChange={(e) => setRol(e.target.value as typeof rol)}>
              <option value="arbitro">{t("rolArbitro")}</option>
              <option value="organizador">{t("rolOrganizador")}</option>
            </select>
          </div>
          <button type="submit" disabled={ocupado} className={cn(secundario, "self-start")}>{t("anadirColaborador")}</button>
        </form>
      )}
      {fallo && <p role="alert" className="mt-2 text-sm text-red-400">{fallo}</p>}
    </section>
  );
}

/** Zona de peligro: borrar el torneo entero. La API solo lo permite a quien lo creó y antes del sorteo. */
function Eliminar({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos.ajustes");
  const router = useRouter();
  const { hacer, ocupado, fallo, limpiarFallo } = useCambios(`/torneos/${torneo.id}`, [["torneos-mios"], ["torneos-publicos"]], useTranslations("torneos.gestion")("errorGenerico"));
  const [preguntando, setPreguntando] = useState(false);
  const sePuede = torneo.estado === "inscripcion";
  return (
    <section aria-labelledby="ajustes-peligro" className="rounded-2xl border border-red-500/40 bg-red-500/5 p-4">
      <h2 id="ajustes-peligro" className="font-bold text-red-300">{t("peligro")}</h2>
      <p className="mt-1 text-sm text-neutral-400">{t(sePuede ? "eliminarAyuda" : "eliminarSorteado")}</p>
      <button type="button" disabled={!sePuede} onClick={() => setPreguntando(true)} className="mt-3 flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-5 font-semibold text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40">
        <Trash2 aria-hidden="true" className="size-5" />
        {t("eliminar")}
      </button>
      {preguntando && (
        <DialogoConfirmar
          titulo={t("eliminarTitulo", { nombre: torneo.nombre })}
          texto={t("eliminarTexto")}
          confirmar={t("siEliminar")}
          cancelar={t("noEliminar")}
          ocupado={ocupado}
          fallo={fallo}
          // Primero se sale: la pantalla del torneo dejaría de encontrarlo al refrescarse
          onConfirmar={async () => (await hacer("", { method: "DELETE" })) && router.replace("/app/torneos")}
          onCerrar={() => {
            limpiarFallo();
            setPreguntando(false);
          }}
        />
      )}
    </section>
  );
}

/** Cómo se juega el torneo y el diálogo para cambiarlo mientras no se haya sorteado */
function Formato({ torneo }: { torneo: TorneoDTO }) {
  const t = useTranslations("torneos");
  const { hacer, ocupado, fallo, limpiarFallo } = useAccion(torneo.id, t("gestion.errorGenerico"));
  const [categoria] = torneo.categorias;
  /** null = diálogo cerrado; al abrir se parte siempre del formato guardado */
  const [b, setB] = useState<Borrador | null>(null);
  const abrir = () => {
    limpiarFallo();
    setB({ ...BORRADOR_INICIAL, tipo: torneo.tipo, ...borradorDeCategoria(categoria) });
  };
  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (b && (await hacer("", { method: "PATCH", body: { categoria: categoriaDe(b) } }))) setB(null);
  };

  return (
    <section aria-labelledby="ajustes-formato" className={bloque}>
      <h2 id="ajustes-formato" className="font-bold">{t("ajustes.formato")}</h2>
      <p className="mt-1 text-neutral-200">
        {t(`formato.${categoria.formato}`)}{categoria.eliminacion === "doble" && ` · ${t("formato.doble")}`} · {t("resultado.formato", { mejorDe: categoria.formatoCuadro.mejorDe, goles: categoria.formatoCuadro.golesPorJuego })}
      </p>
      <p className="mt-1 text-sm text-neutral-400">{t("ajustes.formatoAyuda")}</p>
      <button type="button" onClick={abrir} className={cn(secundario, "mt-3")}>{t("ajustes.cambiarFormato")}</button>

      <Dialog open={!!b} onOpenChange={(abierto) => !abierto && setB(null)}>
        <DialogContent showCloseButton={false} className={CLASE_DIALOGO}>
          <DialogHeader>
            <DialogTitle>{t("ajustes.cambiarFormato")}</DialogTitle>
            <DialogDescription>{t("ajustes.formatoAyuda")}</DialogDescription>
          </DialogHeader>
          {b && (
            <form onSubmit={guardar} noValidate>
              {/* ajustar: mantiene grupos y clasificadas dentro de lo que permiten las parejas */}
              <CamposParejas b={b} cambiar={(cambio) => setB(ajustar({ ...b, ...cambio }))} />
              <div className="mt-6">
                <CamposFormato b={b} cambiar={(cambio) => setB(ajustar({ ...b, ...cambio }))} />
              </div>
              {fallo && <p role="alert" className="mt-3 text-sm text-red-400">{fallo}</p>}
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => setB(null)} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">{t("ajustes.cancelar")}</button>
                <button type="submit" disabled={ocupado} className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">{t("ajustes.guardarFormato")}</button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
