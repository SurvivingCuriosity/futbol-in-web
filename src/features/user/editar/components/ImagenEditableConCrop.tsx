"use client";

import { RecortarFoto } from "@/src/shared/components/RecortarFoto/RecortarFoto";
import { Camera } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

type Props = {
  url: string;
  onNewImage: (file: File) => void;
  width?: number;
  height?: number;
  loading?: boolean;
};

/** La foto de perfil como botón: al tocarla se elige otra, se recorta y se entrega lista para subir */
export const ImagenEditableConCrop = ({ url, onNewImage, width = 150, height = 150, loading = false }: Props) => {
  const t = useTranslations("user.imagen");
  const [aRecortar, setARecortar] = useState<File | null>(null);
  /** Lo recién recortado se enseña ya, sin esperar a que la subida devuelva su dirección */
  const [vista, setVista] = useState<{ de: string; src: string } | null>(null);
  const src = (vista?.de === url && vista.src) || url || "/default_user.svg";

  return (
    // relative: ancla el input oculto a la foto y no a la página
    <div className="relative inline-block">
      <label
        style={{ width, height }}
        className="group relative block cursor-pointer rounded-full outline-none has-focus-visible:ring-2 has-focus-visible:ring-primary has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-neutral-950"
      >
        <Image src={src} alt={t("avatarAlt")} width={width} height={height} className="size-full rounded-full border border-neutral-700 bg-neutral-800 object-cover" />
        {/* Siempre a la vista: en una pantalla táctil no hay "pasar por encima" que lo descubra */}
        <span className="absolute bottom-0 right-0 flex size-10 items-center justify-center rounded-full border-2 border-neutral-950 bg-primary text-neutral-950 transition-transform group-hover:scale-105">
          <Camera aria-hidden="true" className="size-5" />
        </span>
        {loading && (
          <span role="status" className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
            <span className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          aria-label={t("cambiar")}
          disabled={loading}
          className="sr-only"
          onChange={(e) => {
            setARecortar(e.target.files?.[0] ?? null);
            // Vaciado, elegir otra vez la misma foto vuelve a avisar
            e.target.value = "";
          }}
        />
      </label>

      {aRecortar && (
        <RecortarFoto
          fichero={aRecortar}
          onCerrar={() => setARecortar(null)}
          onListo={(recortada) => {
            setARecortar(null);
            setVista({ de: url, src: URL.createObjectURL(recortada) });
            onNewImage(recortada);
          }}
        />
      )}
    </div>
  );
};
