"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/shared/components/ui/dialog";
import { cn } from "@/src/shared/utils/cn";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { CLASE_DIALOGO } from "./DialogoConfirmar";

const PROPIOS = ["futbolin.app", "www.futbolin.app"];

/** A dónde lleva dentro de la app lo leído en un QR; `null` si no es un enlace de Futbol-in */
export const destinoDeQr = (texto: string, aqui: string) => {
  try {
    const url = new URL(texto.trim());
    if (!/^https?:$/.test(url.protocol) || ![new URL(aqui).host, ...PROPIOS].includes(url.host)) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
};

/** Lee con la cámara el QR de un torneo (o de un equipo) y abre su enlace sin salir de la app */
export function EscanearQr({ onCerrar }: { onCerrar: () => void }) {
  const t = useTranslations("torneos.escanear");
  const video = useRef<HTMLVideoElement>(null);
  const [estado, setEstado] = useState<"buscando" | "sinCamara" | "ajeno" | "abriendo">("buscando");

  useEffect(() => {
    if (estado !== "buscando") return;
    let vivo = true;
    let camara: MediaStream | undefined;
    let turno = 0;
    const soltar = () => {
      vivo = false;
      clearTimeout(turno);
      camara?.getTracks().forEach((pista) => pista.stop());
    };

    (async () => {
      try {
        const [{ default: jsQR }, flujo] = await Promise.all([
          import("jsqr"),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }),
        ]);
        camara = flujo;
        if (!vivo || !video.current) return soltar();
        video.current.srcObject = flujo;
        await video.current.play().catch(() => undefined);

        const lienzo = document.createElement("canvas");
        const pincel = lienzo.getContext("2d", { willReadFrequently: true })!;
        const mirar = () => {
          const v = video.current;
          if (!vivo || !v) return;
          if (v.videoWidth) {
            // Con 640 px de lado sobra para un QR y leerlo cuesta poco en un móvil
            const escala = Math.min(1, 640 / Math.max(v.videoWidth, v.videoHeight));
            lienzo.width = Math.round(v.videoWidth * escala);
            lienzo.height = Math.round(v.videoHeight * escala);
            pincel.drawImage(v, 0, 0, lienzo.width, lienzo.height);
            const leido = jsQR(pincel.getImageData(0, 0, lienzo.width, lienzo.height).data, lienzo.width, lienzo.height);
            if (leido?.data) {
              soltar();
              const destino = destinoDeQr(leido.data, window.location.origin);
              setEstado(destino ? "abriendo" : "ajeno");
              // Carga entera: el enlace del QR no lleva idioma y así lo resuelve el servidor como si se abriera desde fuera
              if (destino) window.location.assign(destino);
              return;
            }
          }
          turno = window.setTimeout(mirar, 150);
        };
        mirar();
      } catch {
        soltar();
        setEstado("sinCamara");
      }
    })();
    return soltar;
  }, [estado]);

  return (
    <Dialog open onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent showCloseButton={false} className={cn(CLASE_DIALOGO, "sm:max-w-md")}>
        <DialogHeader>
          <DialogTitle>{t("titulo")}</DialogTitle>
          <DialogDescription>{t("texto")}</DialogDescription>
        </DialogHeader>
        {estado === "sinCamara" ? (
          <p role="alert" className="text-sm text-red-400">{t("sinCamara")}</p>
        ) : estado === "ajeno" ? (
          <>
            <p role="alert" className="text-sm text-red-400">{t("ajeno")}</p>
            <button type="button" onClick={() => setEstado("buscando")} className="h-12 cursor-pointer rounded-xl bg-accent font-semibold text-accent-foreground hover:bg-accent/90">
              {t("otraVez")}
            </button>
          </>
        ) : (
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-neutral-900">
            {/* playsInline: sin él, el iPhone abre el vídeo a pantalla completa */}
            <video ref={video} muted playsInline aria-label={t("camara")} className="size-full object-cover" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-accent/80" />
            <p role="status" className="absolute inset-x-0 bottom-2 text-center text-sm text-neutral-200">{estado === "abriendo" ? t("abriendo") : t("buscando")}</p>
          </div>
        )}
        <button type="button" onClick={onCerrar} className="h-12 cursor-pointer rounded-xl border border-neutral-700 font-semibold hover:bg-neutral-900">
          {t("cerrar")}
        </button>
      </DialogContent>
    </Dialog>
  );
}
