"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { AvatarEquipo } from "@/src/features/equipos/AvatarEquipo";
import { useMisEquipos } from "@/src/features/equipos/useEquipos";
import { Link } from "@/src/i18n/navigation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { CLASE_DIALOGO } from "../components/DialogoConfirmar";
import { DialogoYaInscrito, YA_INSCRITO } from "../components/DialogoYaInscrito";
import { useAccion } from "../gestion/useAccion";

const secundario = "flex h-12 flex-1 cursor-pointer items-center justify-center rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900";

type Props = {
  torneoId: string;
  /** Si hay que escribir la contraseña del torneo; opcional cuando sin ella se puede pedir plaza */
  password?: "obligatoria" | "opcional";
  /** No se entra directamente: se pide plaza y quien organiza acepta */
  pide?: boolean;
  /** El código del QR de inscripción y el del enlace del torneo, si se llegó con ellos */
  codigo?: string;
  enlace?: string;
  onCerrar: () => void;
};

/** El jugador elige uno de sus equipos; la contraseña solo se pide si el torneo se apunta con ella */
export function DialogoApuntarse({ torneoId, password: pidePassword, pide, codigo, enlace, onCerrar }: Props) {
  const conPassword = !!pidePassword;
  const t = useTranslations("torneos.inscripcion");
  const { token, user } = useAuth();
  const { data, isLoading } = useMisEquipos(token);
  const { hacer, ocupado, fallo: motivo, codigo: rechazo, limpiarFallo } = useAccion(torneoId, t("errorGenerico"));
  // Que alguien ya esté inscrito se avisa en un diálogo propio, no como un error del formulario
  const repetido = rechazo === YA_INSCRITO;
  const fallo = repetido ? null : motivo;
  // Solo juegan los equipos en los que el compañero ya ha aceptado
  const equipos = (data ?? []).filter((e) => e.estado === "activo");
  const [elegido, setElegido] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [faltan, setFaltan] = useState({ equipo: false, password: false });
  // Con un solo equipo no hay nada que elegir
  const equipoId = elegido ?? (equipos.length === 1 ? equipos[0].id : null);

  const apuntar = async (e: React.FormEvent) => {
    e.preventDefault();
    const f = { equipo: !equipoId, password: pidePassword === "obligatoria" && !password };
    setFaltan(f);
    if (f.equipo || f.password) return;
    // Solo viaja lo que se tiene: la contraseña escrita, el código del QR, el enlace del torneo
    const prueba = { ...(conPassword && password && { password }), ...(codigo && { codigo }), ...(enlace && { enlace }) };
    if (await hacer("/parejas", { method: "POST", body: { equipoId, ...prueba } })) onCerrar();
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={CLASE_DIALOGO}>
        <DialogHeader>
          <DialogTitle>{t(pide ? "pedirPlaza" : "titulo")}</DialogTitle>
          <DialogDescription>{t(conPassword ? "ayuda" : "ayudaEquipo")}</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <p role="status" className="py-4 text-center text-sm text-neutral-400">{t("cargando")}</p>
        ) : equipos.length === 0 ? (
          <>
            <p className="text-sm text-neutral-300">{t("sinEquipos")}</p>
            <div className="flex gap-3">
              <button type="button" onClick={onCerrar} className={secundario}>{t("cancelar")}</button>
              <Link href="/app/equipos" className="flex h-12 flex-2 items-center justify-center rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90">
                {t("irAEquipos")}
              </Link>
            </div>
          </>
        ) : (
          <form onSubmit={apuntar} noValidate className="flex flex-col gap-4">
            <fieldset>
              <legend className="mb-1.5 block text-sm font-medium text-neutral-300">{t("equipo")}</legend>
              <div className="flex flex-col gap-2">
                {equipos.map((e) => {
                  const companero = e.jugadores.find((j) => j.userId !== user?.id) ?? e.jugadores[1];
                  return (
                    // relative: ancla el radio oculto a su tarjeta y no a la página
                    <label key={e.id} className="relative flex cursor-pointer items-center gap-3 rounded-xl border border-neutral-700 p-3 has-checked:border-accent has-checked:bg-accent/10 has-focus-visible:border-accent">
                      <input type="radio" name="equipo" className="sr-only" checked={equipoId === e.id} onChange={() => setElegido(e.id)} />
                      <AvatarEquipo nombre={e.nombre} color={e.color} fotoUrl={e.fotoUrl} className="size-10 text-base" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{e.nombre}</span>
                        {companero && <span className="block truncate text-sm text-neutral-400">{t("con", { nombre: companero.nombre })}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
              {faltan.equipo && <p className="mt-1.5 text-sm text-red-400">{t("faltaEquipo")}</p>}
            </fieldset>

            {conPassword && (
            <div>
              <label htmlFor="torneo-password" className="mb-1.5 block text-sm font-medium text-neutral-300">{t("password")}</label>
              {/* Texto a la vista: es una clave compartida que se dicta en el bar, no una contraseña personal */}
              <input
                id="torneo-password"
                className="h-12 w-full rounded-xl border border-neutral-700 bg-neutral-900 px-4 text-base text-neutral-50 focus:border-accent focus:outline-none"
                maxLength={40}
                autoComplete="off"
                autoCapitalize="none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={faltan.password}
              />
              {pidePassword === "opcional" && <p className="mt-1.5 text-sm text-neutral-400">{t("passwordOpcional")}</p>}
              {faltan.password && <p className="mt-1.5 text-sm text-red-400">{t("faltaPassword")}</p>}
            </div>
            )}

            {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
            <div className="flex gap-3">
              <button type="button" onClick={onCerrar} className={secundario}>{t("cancelar")}</button>
              <button type="submit" disabled={ocupado} className="h-12 flex-2 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
                {t(pide ? "pedirPlaza" : "apuntarme")}
              </button>
            </div>
          </form>
        )}
        {repetido && motivo && <DialogoYaInscrito texto={motivo} onCerrar={limpiarFallo} />}
      </DialogContent>
    </Dialog>
  );
}
