"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useCambios } from "@/src/features/torneos/gestion/useAccion";
import { useTranslations } from "next-intl";
import { AvatarEquipo } from "./AvatarEquipo";
import { EquipoDTO } from "./types";
import { useMisEquipos } from "./useEquipos";

/** Las invitaciones a equipos que esperan mi respuesta, con aceptar y rechazar */
export function InvitacionesEquipo({ equipos }: { equipos: EquipoDTO[] }) {
  const t = useTranslations("equipos");
  const { hacer, ocupado, fallo } = useCambios("/equipos", [["equipos"]], t("errorGenerico"));
  const invitaciones = equipos.filter((e) => e.pendienteDeMi);
  if (invitaciones.length === 0) return null;

  return (
    // torneos: también se enseña en inicio, fuera de la sección naranja
    <section aria-labelledby="equipos-invitaciones" className="torneos">
      <h2 id="equipos-invitaciones" className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-400">{t("invitaciones")}</h2>
      {fallo && <p role="alert" className="mb-2 text-sm text-red-400">{fallo}</p>}
      <ul className="flex flex-col gap-2">
        {invitaciones.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-3">
            <AvatarEquipo nombre={e.nombre} color={e.color} fotoUrl={e.fotoUrl} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{e.nombre}</span>
              <span className="block truncate text-sm text-neutral-300">{t("teInvita", { nombre: e.jugadores[0].nombre })}</span>
            </span>
            <span className="flex gap-2">
              <button type="button" disabled={ocupado} onClick={() => hacer(`/${e.id}/rechazar`, { method: "POST", body: {} })} className="h-11 cursor-pointer rounded-xl border border-neutral-700 px-4 text-sm font-semibold hover:bg-neutral-900 disabled:opacity-60">
                {t("rechazar")}
              </button>
              <button type="button" disabled={ocupado} onClick={() => hacer(`/${e.id}/aceptar`, { method: "POST", body: {} })} className="h-11 cursor-pointer rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
                {t("aceptar")}
              </button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Alerta para la pantalla de inicio: solo aparece si alguien me ha invitado a un equipo */
export function AvisoInvitaciones() {
  const { token } = useAuth();
  const { data: equipos } = useMisEquipos(token);
  if (!equipos?.some((e) => e.pendienteDeMi)) return null;
  return (
    <div className="mb-4 md:mb-8">
      <InvitacionesEquipo equipos={equipos} />
    </div>
  );
}
