"use client";

import { API_URL } from "@/src/config";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { CLASE_DIALOGO } from "@/src/features/torneos/components/DialogoConfirmar";
import { useCambios } from "@/src/features/torneos/gestion/useAccion";
import { queryClient } from "@/src/shared/client/queryClient";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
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
  const [corto, setCorto] = useState(false);
  const [foto, setFoto] = useState({ url: equipo?.fotoUrl ?? null, subiendo: false, fallo: null as string | null });

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const limpio = nombre.trim();
    setCorto(limpio.length < 2);
    if (limpio.length < 2) return;
    const hecho = equipo
      ? await hacer(`/${equipo.id}`, { method: "PATCH", body: { nombre: limpio, color } })
      : await hacer("", { method: "POST", body: { nombre: limpio, color, ...(companero && { companero: companero.nombre }) } });
    if (hecho) onCerrar();
  };

  // La foto va aparte del resto: es un fichero y se guarda nada más elegirla
  const subirFoto = async (fichero?: File) => {
    if (!fichero || !equipo) return;
    setFoto((f) => ({ ...f, subiendo: true, fallo: null }));
    const cuerpo = new FormData();
    cuerpo.append("file", fichero);
    try {
      const res = await fetch(`${API_URL}/equipos/${equipo.id}/foto`, { method: "PUT", body: cuerpo, headers: { Authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message);
      setFoto({ url: json?.data?.fotoUrl ?? null, subiendo: false, fallo: null });
      queryClient.invalidateQueries({ queryKey: ["equipos"] });
    } catch (err) {
      setFoto((f) => ({ ...f, subiendo: false, fallo: (err instanceof Error && err.message) || t("errorGenerico") }));
    }
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={CLASE_DIALOGO}>
        <DialogHeader>
          <DialogTitle>{equipo ? t("form.editarTitulo") : t("crear")}</DialogTitle>
          <DialogDescription>{equipo ? t("form.editarAyuda") : t("form.crearAyuda")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={guardar} noValidate className="flex flex-col gap-4">
          {equipo && (
            <div className="flex items-center gap-3">
              <AvatarEquipo nombre={nombre || equipo.nombre} color={color} fotoUrl={foto.url} className="size-16 text-2xl" />
              {/* relative: ancla el input oculto a su botón y no a la página */}
              <label className="relative flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900 has-focus-visible:border-accent">
                <Camera aria-hidden="true" className="size-5" />
                {foto.subiendo ? t("form.subiendo") : t("form.cambiarFoto")}
                <input type="file" accept="image/*" className="sr-only" aria-label={t("form.cambiarFoto")} disabled={foto.subiendo} onChange={(e) => subirFoto(e.target.files?.[0])} />
              </label>
            </div>
          )}
          {foto.fallo && <p role="alert" className="text-sm text-red-400">{foto.fallo}</p>}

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
            <div>
              <BuscadorJugador etiqueta={t("form.companero")} elegido={companero} onElegir={setCompanero} />
              {!companero && <p className="mt-1.5 text-sm text-neutral-400">{t("form.companeroAyuda")}</p>}
            </div>
          )}

          {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onCerrar} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
              {t("form.cancelar")}
            </button>
            <button type="submit" disabled={ocupado} className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
              {equipo ? t("form.guardar") : t("crear")}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
