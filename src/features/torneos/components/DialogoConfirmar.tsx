"use client";

import { cn } from "@/src/shared/utils/cn";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";

type Props = {
  titulo: string;
  texto: string;
  /** Texto del botón que confirma, p. ej. "Sí, quitar" */
  confirmar: string;
  cancelar: string;
  ocupado?: boolean;
  /** Motivo si la acción falló: el diálogo sigue abierto para reintentar */
  fallo?: string | null;
  onConfirmar: () => void;
  onCerrar: () => void;
};

/**
 * Aspecto de los diálogos de torneos y equipos. `torneos`: el diálogo se pinta fuera
 * de la sección y sin la clase perdería el acento naranja.
 */
export const CLASE_DIALOGO = "torneos max-h-[calc(100dvh-2rem)] overflow-y-auto border-neutral-800 bg-neutral-950 text-neutral-50";

/** Confirmación de algo que borra datos. Se monta solo mientras hay algo que confirmar. */
export function DialogoConfirmar({ titulo, texto, confirmar, cancelar, ocupado, fallo, onConfirmar, onCerrar }: Props) {
  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle>{titulo}</DialogTitle>
          <DialogDescription>{texto}</DialogDescription>
        </DialogHeader>
        {fallo && <p role="alert" className="text-sm text-red-400">{fallo}</p>}
        <div className="flex gap-3">
          <button type="button" onClick={onCerrar} className="h-12 flex-1 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
            {cancelar}
          </button>
          <button type="button" disabled={ocupado} onClick={onConfirmar} className="h-12 flex-1 cursor-pointer rounded-xl bg-red-500/15 font-semibold text-red-300 hover:bg-red-500/25 disabled:opacity-60">
            {confirmar}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
