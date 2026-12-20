"use client";

import { API_URL } from "@/src/config";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { CLASE_DIALOGO } from "@/src/features/torneos/components/DialogoConfirmar";
import { useCambios } from "@/src/features/torneos/gestion/useAccion";
import { pedir } from "@/src/features/torneos/hooks/useTorneo";
import { queryClient } from "@/src/shared/client/queryClient";
import { RecortarFoto } from "@/src/shared/components/RecortarFoto/RecortarFoto";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { Switch } from "@/src/shared/components/ui/switch";
import { Camera, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AvatarEquipo } from "./AvatarEquipo";
import { BuscadorJugador, Jugador } from "./BuscadorJugador";
import { COLORES_EQUIPO, EquipoDTO } from "./types";

const campo =
  "h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 placeholder:text-neutral-500 focus:border-accent focus:outline-none";
const etiqueta = "mb-1.5 block text-sm font-medium text-neutral-300";

type Props = {
  /** El equipo que se edita; sin él, se crea uno nuevo */
  equipo?: EquipoDTO;
  onCerrar: () => void;
};

/** Diálogo para crear un equipo o cambiar el nombre, el color y la foto de uno que ya existe */
export function FormularioEquipo({ equipo, onCerrar }: Props) {
  const t = useTranslations("equipos");
  const { token } = useAuth();
  const { hacer, ocupado, fallo } = useCambios("/equipos", [["equipos"]], t("errorGenerico"));
  const [nombre, setNombre] = useState(equipo?.nombre ?? "");
  const [color, setColor] = useState<string>(equipo?.color ?? COLORES_EQUIPO[0]);
  const [companero, setCompanero] = useState<Jugador | null>(null);
  /** Compañero que aún no tiene cuenta: se apunta solo su nombre y el equipo juega desde ya */
  const [sinCuenta, setSinCuenta] = useState({ activo: false, nombre: "", corto: false });
  const [corto, setCorto] = useState(false);
  const [foto, setFoto] = useState({ url: equipo?.fotoUrl ?? null, subiendo: false, fallo: null as string | null });

  // Al crear: la foto elegida espera a que exista el equipo; `id` es el del recién creado
  const [alta, setAlta] = useState({ pendiente: null as File | null, id: null as string | null, ocupado: false, fallo: null as string | null });
  const id = equipo?.id ?? alta.id;
  /** La foto recién elegida, mientras se recorta */
  const [aRecortar, setARecortar] = useState<File | null>(null);

  /** @returns si la foto quedó guardada */
  const mandarFoto = async (equipoId: string, fichero: File) => {
    setFoto((f) => ({ ...f, subiendo: true, fallo: null }));
    const cuerpo = new FormData();
    cuerpo.append("file", fichero);
    try {
      const res = await fetch(`${API_URL}/equipos/${equipoId}/foto`, { method: "PUT", body: cuerpo, headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message);
      setFoto((f) => ({ url: json?.data?.fotoUrl ?? f.url, subiendo: false, fallo: null }));
      queryClient.invalidateQueries({ queryKey: ["equipos"] });
      return true;
    } catch (err) {
      setFoto((f) => ({ ...f, subiendo: false, fallo: (err instanceof Error && err.message) || t("errorGenerico") }));
      return false;
    }
  };

  // La foto va aparte del resto: es un fichero. Con el equipo ya creado se guarda nada más elegirla;
  // en uno nuevo se enseña y se sube al crearlo.
  const elegirFoto = (fichero: File) => {
    if (id) return void mandarFoto(id, fichero);
    setAlta((a) => ({ ...a, pendiente: fichero }));
    setFoto({ url: URL.createObjectURL(fichero), subiendo: false, fallo: null });
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    // Creado ya, pero con la foto sin subir: el botón solo cierra
    if (alta.id) return onCerrar();
    const limpio = nombre.trim();
    const otro = sinCuenta.nombre.trim();
    const faltaOtro = !equipo && sinCuenta.activo && otro.length < 2;
    setCorto(limpio.length < 2);
    setSinCuenta((s) => ({ ...s, corto: faltaOtro }));
    if (limpio.length < 2 || faltaOtro) return;
    if (equipo) {
      if (await hacer(`/${equipo.id}`, { method: "PATCH", body: { nombre: limpio, color } })) onCerrar();
      return;
    }
    setAlta((a) => ({ ...a, ocupado: true, fallo: null }));
    try {
      const nuevo = await pedir<EquipoDTO>("/equipos", { token, method: "POST", body: { nombre: limpio, color, ...(sinCuenta.activo ? { companeroSinCuenta: otro } : companero && { companero: companero.nombre }) } });
      await queryClient.invalidateQueries({ queryKey: ["equipos"] });
      if (alta.pendiente && !(await mandarFoto(nuevo.id, alta.pendiente))) {
        // El equipo existe: se queda abierto para reintentar la foto, sin volver a crearlo
        setAlta((a) => ({ ...a, id: nuevo.id, ocupado: false }));
        return;
      }
      onCerrar();
    } catch (err) {
      setAlta((a) => ({ ...a, ocupado: false, fallo: err instanceof Error && err.message !== "Error" ? err.message : t("errorGenerico") }));
    }
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={CLASE_DIALOGO}>
        <DialogHeader>
          <DialogTitle>{equipo ? t("form.editarTitulo") : t("crear")}</DialogTitle>
          <DialogDescription>{equipo ? t("form.editarAyuda") : t(sinCuenta.activo ? "form.crearAyudaSinCuenta" : "form.crearAyuda")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={guardar} noValidate className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
              <AvatarEquipo nombre={nombre || equipo?.nombre || "?"} color={color} fotoUrl={foto.url} className="size-16 text-2xl" />
              {/* relative: ancla el input oculto a su botón y no a la página */}
              <label className="relative flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900 has-focus-visible:border-accent">
                <Camera aria-hidden="true" className="size-5" />
                {foto.subiendo ? t("form.subiendo") : t(foto.url ? "form.cambiarFoto" : "form.ponerFoto")}
                <input type="file" accept="image/*" className="sr-only" aria-label={t(foto.url ? "form.cambiarFoto" : "form.ponerFoto")} disabled={foto.subiendo} onChange={(e) => {
                    setARecortar(e.target.files?.[0] ?? null);
                    // Vaciado, elegir otra vez la misma foto vuelve a avisar
                    e.target.value = "";
                  }} />
              </label>
          </div>
          {foto.fallo && <p role="alert" className="text-sm text-red-400">{alta.id ? t("form.fotoFallida") : foto.fallo}</p>}

          <div>
            <label htmlFor="equipo-nombre" className={etiqueta}>{t("form.nombre")}</label>
            <input id="equipo-nombre" className={campo} maxLength={30} autoComplete="off" value={nombre} onChange={(e) => setNombre(e.target.value)} aria-invalid={corto} />
            {corto && <p className="mt-1.5 text-sm text-red-400">{t("form.nombreCorto")}</p>}
          </div>

          <fieldset>
            <legend className={etiqueta}>{t("form.color")}</legend>
            <div className="flex flex-wrap gap-2">
              {COLORES_EQUIPO.map((c) => (
                <label key={c} style={{ backgroundColor: c }} className="relative flex size-11 cursor-pointer items-center justify-center rounded-full ring-offset-2 ring-offset-neutral-950 has-checked:ring-2 has-checked:ring-neutral-50 has-focus-visible:ring-2 has-focus-visible:ring-accent">
                  <input type="radio" name="equipo-color" className="sr-only" aria-label={t(`colores.${c}`)} checked={color === c} onChange={() => setColor(c)} />
                  {color === c && <Check aria-hidden="true" className="size-5 text-neutral-950" strokeWidth={3} />}
                </label>
              ))}
            </div>
          </fieldset>

          {!equipo && (
            <div className="flex flex-col gap-3">
              {sinCuenta.activo ? (
                <div>
                  <label htmlFor="equipo-sin-cuenta" className={etiqueta}>{t("form.nombreCompanero")}</label>
                  <input id="equipo-sin-cuenta" className={campo} maxLength={30} autoComplete="off" value={sinCuenta.nombre} onChange={(e) => setSinCuenta((s) => ({ ...s, nombre: e.target.value }))} aria-invalid={sinCuenta.corto} />
                  {sinCuenta.corto ? <p className="mt-1.5 text-sm text-red-400">{t("form.nombreCorto")}</p> : <p className="mt-1.5 text-sm text-neutral-400">{t("form.sinCuentaAyuda")}</p>}
                </div>
              ) : (
                <div>
                  <BuscadorJugador etiqueta={t("form.companero")} elegido={companero} onElegir={setCompanero} />
                  {!companero && <p className="mt-1.5 text-sm text-neutral-400">{t("form.companeroAyuda")}</p>}
                </div>
              )}
              {!companero && (
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-neutral-300">
                  {t("form.sinCuenta")}
                  <Switch checked={sinCuenta.activo} onCheckedChange={(activo) => setSinCuenta((s) => ({ ...s, activo, corto: false }))} />
                </label>
              )}
            </div>
          )}

          {(fallo || alta.fallo) && <p role="alert" className="text-sm text-red-400">{fallo || alta.fallo}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onCerrar} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
              {t("form.cancelar")}
            </button>
            <button type="submit" disabled={ocupado || alta.ocupado || foto.subiendo} className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
              {alta.id ? t("cerrar") : equipo ? t("form.guardar") : t("crear")}
            </button>
          </div>
        </form>
        {aRecortar && (
          <RecortarFoto
            fichero={aRecortar}
            className="torneos"
            onCerrar={() => setARecortar(null)}
            onListo={(recortada) => {
              setARecortar(null);
              elegirFoto(recortada);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
