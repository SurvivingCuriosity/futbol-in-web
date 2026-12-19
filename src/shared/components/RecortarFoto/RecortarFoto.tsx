"use client";

import { Button } from "@/src/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import ReactCrop, { centerCrop, makeAspectCrop, PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { recortar } from "./recortar";

type Props = {
  /** La foto tal como la eligió la persona */
  fichero: File;
  /** La foto ya recortada, cuadrada, lista para subir */
  onListo: (recortada: File) => void;
  onCerrar: () => void;
  /** Clases del diálogo, p. ej. para que herede el color de la sección que lo abre */
  className?: string;
};

/**
 * Diálogo para recortar una foto en cuadrado antes de subirla (se enseña redonda, como se verá).
 * Se monta solo mientras hay una foto por recortar.
 */
export function RecortarFoto({ fichero, onListo, onCerrar, className }: Props) {
  const t = useTranslations("common.recorte");
  // La dirección local de la foto se libera al salir (cancelar o usar), no en un efecto:
  // en desarrollo React desmonta y vuelve a montar, y la foto se quedaba sin abrir
  const [src] = useState(() => URL.createObjectURL(fichero));
  const cerrar = () => {
    URL.revokeObjectURL(src);
    onCerrar();
  };
  const imagen = useRef<HTMLImageElement>(null);
  const [zona, setZona] = useState<PercentCrop>();
  const [estado, setEstado] = useState<"cargando" | "lista" | "recortando" | "ilegible" | "fallo">("cargando");

  const usar = async () => {
    if (!imagen.current || !zona) return;
    setEstado("recortando");
    try {
      const recortada = await recortar(imagen.current, zona, fichero.name.replace(/\.[^.]+$/, "") + ".jpg");
      URL.revokeObjectURL(src);
      onListo(recortada);
    } catch {
      setEstado("fallo");
    }
  };

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && cerrar()}>
      <DialogContent showCloseButton={false} className={cn("max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border-neutral-800 bg-neutral-950 text-neutral-50 sm:max-w-lg", className)}>
        <DialogHeader>
          <DialogTitle>{t("titulo")}</DialogTitle>
          <DialogDescription>{t("ayuda")}</DialogDescription>
        </DialogHeader>

        {estado === "ilegible" ? (
          <p role="alert" className="rounded-2xl border border-neutral-800 p-6 text-center text-sm text-red-400">{t("ilegible")}</p>
        ) : (
          // La foto se ajusta al hueco que haya: ni se sale del diálogo en un móvil ni obliga a desplazarse
          <div className="flex min-h-40 items-center justify-center rounded-2xl bg-neutral-900">
            <ReactCrop
              crop={zona}
              onChange={(_, porcentaje) => setZona(porcentaje)}
              aspect={1}
              circularCrop
              keepSelection
              minWidth={48}
              // El alto se limita aquí y la foto lo hereda (la hoja del recortador ignora el de la propia imagen):
              // lo que deja libre el resto del diálogo, para que los botones queden a la vista sin desplazarse
              className="max-h-[max(7.5rem,min(60dvh,calc(100dvh-17rem)))]"
              ariaLabels={{ cropArea: t("zona"), nwDragHandle: t("zona"), nDragHandle: t("zona"), neDragHandle: t("zona"), eDragHandle: t("zona"), seDragHandle: t("zona"), sDragHandle: t("zona"), swDragHandle: t("zona"), wDragHandle: t("zona") }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- una imagen local (blob) que el recortador necesita medir */}
              <img
                ref={imagen}
                src={src}
                alt={t("imagenAlt")}
                className="block w-auto max-w-full"
                onError={() => setEstado("ilegible")}
                onLoad={(e) => {
                  const { naturalWidth: ancho, naturalHeight: alto } = e.currentTarget;
                  // De entrada, el mayor cuadrado centrado: sirve sin tocar nada
                  setZona(centerCrop(makeAspectCrop({ unit: "%", width: 100 }, 1, ancho, alto), ancho, alto));
                  setEstado("lista");
                }}
              />
            </ReactCrop>
          </div>
        )}
        {estado === "fallo" && <p role="alert" className="text-sm text-red-400">{t("fallo")}</p>}

        <DialogFooter className="gap-3">
          <Button type="button" variant="ghost" onClick={cerrar} className="h-11 rounded-full px-5 text-neutral-200 hover:bg-neutral-800 hover:text-white">
            {t("cancelar")}
          </Button>
          <Button type="button" onClick={usar} disabled={estado !== "lista" && estado !== "fallo"} className="h-11 rounded-full px-6 font-semibold">
            {t("usar")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
