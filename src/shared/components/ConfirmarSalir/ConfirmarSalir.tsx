"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Button } from "@/src/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { useTranslations } from "next-intl";

/** Pregunta antes de cerrar la sesión. Se monta solo mientras está abierto. */
export function ConfirmarSalir({ onCerrar }: { onCerrar: () => void }) {
  const t = useTranslations("common.salir");
  const { logout } = useAuth();

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className="rounded-3xl border-neutral-800 bg-neutral-950 text-neutral-50 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">{t("titulo")}</DialogTitle>
          <DialogDescription className="text-neutral-400">{t("texto")}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2 gap-3">
          <Button variant="ghost" autoFocus onClick={onCerrar} className="h-11 rounded-full px-5 font-semibold text-neutral-200 hover:bg-neutral-800 hover:text-white dark:hover:bg-neutral-800">
            {t("cancelar")}
          </Button>
          <Button
            onClick={() => {
              onCerrar();
              logout();
            }}
            className="h-11 rounded-full bg-red-500 px-5 font-semibold text-white hover:bg-red-400"
          >
            {t("confirmar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
