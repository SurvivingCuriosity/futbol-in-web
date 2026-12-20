"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { CLASE_DIALOGO } from "./DialogoConfirmar";

/** Código con el que la API rechaza una pareja porque uno de sus jugadores ya juega el torneo */
export const YA_INSCRITO = "JUGADOR_YA_INSCRITO";

/** Avisa de quién está ya inscrito en el torneo. `texto` lo da la API con el nombre del jugador. */
export function DialogoYaInscrito({ texto, onCerrar }: { texto: string; onCerrar: () => void }) {
  const t = useTranslations("torneos.yaInscrito");
  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle>{t("titulo")}</DialogTitle>
          <DialogDescription>{texto}</DialogDescription>
        </DialogHeader>
        <p className="text-sm text-neutral-400">{t("ayuda")}</p>
        <button type="button" onClick={onCerrar} className="h-12 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90">
          {t("entendido")}
        </button>
      </DialogContent>
    </Dialog>
  );
}
