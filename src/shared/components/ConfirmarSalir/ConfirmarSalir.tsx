"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useTranslations } from "next-intl";

const boton = "h-11 rounded-full px-5 text-sm font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 active:scale-[0.97]";

/**
 * Pregunta antes de cerrar la sesión. Se monta solo mientras está abierto.
 * shortcut: usa el <dialog> del navegador porque en producción aún no está el Dialog de shadcn;
 * cuando llegue (rama de torneos), pasar a ese para que todos los diálogos sean iguales.
 */
export function ConfirmarSalir({ onCerrar }: { onCerrar: () => void }) {
  const t = useTranslations("common.salir");
  const { logout } = useAuth();

  return (
    <dialog
      // Como diálogo modal: el foco se queda dentro y Escape lo cierra
      ref={(d) => {
        if (d && !d.open) d.showModal();
      }}
      onClose={onCerrar}
      // Un clic en el fondo (fuera de la caja) lo cierra
      onClick={(e) => e.target === e.currentTarget && onCerrar()}
      aria-labelledby="salir-titulo"
      aria-describedby="salir-texto"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl border border-neutral-800 bg-neutral-950 p-0 text-neutral-50 shadow-2xl transition-[opacity,scale] duration-200 ease-out backdrop:bg-black/60 backdrop:backdrop-blur-sm starting:scale-95 starting:opacity-0 motion-reduce:transition-none"
    >
      <div className="p-6">
        <h2 id="salir-titulo" className="text-xl font-bold">{t("titulo")}</h2>
        <p id="salir-texto" className="mt-2 text-sm text-neutral-400">{t("texto")}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" autoFocus onClick={onCerrar} className={`${boton} text-neutral-200 hover:bg-neutral-800 focus-visible:ring-neutral-500`}>
            {t("cancelar")}
          </button>
          <button
            type="button"
            onClick={() => {
              onCerrar();
              logout();
            }}
            className={`${boton} bg-red-500 text-white hover:bg-red-400 focus-visible:ring-red-400`}
          >
            {t("confirmar")}
          </button>
        </div>
      </div>
    </dialog>
  );
}
