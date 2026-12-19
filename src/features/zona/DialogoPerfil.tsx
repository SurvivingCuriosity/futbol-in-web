"use client";

import { Link } from "@/src/i18n/navigation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { Camera, ChevronRight, MapPin, Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import { AVISOS } from "./avisos";

type Aviso = (typeof AVISOS)[number];
const ICONOS = { zona: MapPin, foto: Camera, posicion: Shield };

type Props = {
  /** Lo que le falta al perfil, por orden de importancia */
  faltan: Aviso[];
  onCerrar: () => void;
};

/** Bienvenida al entrar por primera vez: todo lo que le falta al perfil, cada cosa con su enlace */
export function DialogoPerfil({ faltan, onCerrar }: Props) {
  const t = useTranslations("zona");
  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent
        showCloseButton={false}
        // No se cierra por tocar fuera: hay que elegir entre completar ahora o dejarlo para luego
        onInteractOutside={(e) => e.preventDefault()}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto border-neutral-800 bg-neutral-950 text-neutral-50 sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-accent">{t("aviso.titulo")}</DialogTitle>
          <DialogDescription className="text-neutral-300">{t("dialogo.texto", { n: faltan.length })}</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2">
          {faltan.map(({ clave, href }) => {
            const Icono = ICONOS[clave];
            return (
              <li key={clave}>
                <Link href={href} onClick={onCerrar} className="flex min-h-16 items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3 hover:border-accent/60">
                  <Icono aria-hidden="true" className="size-6 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{t(`dialogo.${clave}`)}</span>
                    <span className="block text-sm text-neutral-400">{t(`aviso.${clave}`)}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-neutral-500" />
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-2">
          <Link href={faltan[0].href} onClick={onCerrar} className="flex h-12 items-center justify-center rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90">
            {t("dialogo.empezar")}
          </Link>
          <button type="button" onClick={onCerrar} className="h-12 cursor-pointer rounded-xl font-semibold text-neutral-300 hover:bg-neutral-900">
            {t("dialogo.luego")}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
