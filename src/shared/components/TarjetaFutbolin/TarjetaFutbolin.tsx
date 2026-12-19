"use client";

import { faBuilding, faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SpotDTO } from "futbol-in-core/types";
import { useLocale } from "next-intl";
import { etiquetaEnum } from "@/src/i18n/enums";
import { cn } from "../../utils/cn";
import { ImagenFondoFutbolin } from "../ImagenFondoFutbolin";
import { LogoFutbolin } from "../LogoFutbolin";

export function TarjetaFutbolin({
  futbolin,
  onClick,
  bottomText = "",
  isSelected = false,
  pieEnLinea = false,
}: {
  futbolin: SpotDTO;
  onClick: () => void;
  bottomText?: string;
  isSelected?: boolean;
  /** El texto de pie va en la última línea, a la derecha del bar, y la tarjeta queda más baja */
  pieEnLinea?: boolean;
}) {
  const locale = useLocale();
  if (!futbolin) return null;

  const partes = futbolin.ciudad.split(",").map((p) => p.trim());
  const ciudad =
    partes.length > 1 && partes[0] === partes[1] ? partes[0] : partes[0];

  return (
    <button
      onClick={onClick}
      className={cn(
        `w-full relative flex flex-col overflow-hidden rounded-2xl border ${
          isSelected
            ? "border-primary bg-neutral-900"
            : "border-neutral-800 bg-neutral-950"
        }   text-left`
      )}
    >
      <ImagenFondoFutbolin
        tipo={futbolin.tipoFutbolin}
        isSelected={isSelected}
      />

      {/* Contenido */}
      <div className="relative flex flex-col gap-0.5 p-3">
        <div className="flex items-center gap-2">
          <LogoFutbolin tipo={futbolin.tipoFutbolin} size={28} />
          <h3 className="min-w-0 flex-1 truncate text-lg font-bold text-white leading-tight">
            {etiquetaEnum(futbolin.tipoFutbolin, locale)}
          </h3>
        </div>

        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <FontAwesomeIcon icon={faMapMarkerAlt} width={24} height={24} />
          <span className="truncate">{ciudad}</span>
        </div>

        {/* Última línea: el bar y, a su derecha, el dato de pie (distancia, hace cuánto) */}
        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <FontAwesomeIcon icon={faBuilding} width={24} height={24} />
          <span className="min-w-0 flex-1 truncate">{futbolin.nombre}</span>
          {bottomText && pieEnLinea && (
            <p className="shrink-0 rounded bg-neutral-950/80 px-2 py-0.5 text-xs font-semibold text-primary">{bottomText}</p>
          )}
        </div>
      </div>
      {bottomText && !pieEnLinea && (
        <p className="relative mx-2 mb-2 w-fit rounded bg-neutral-950/80 px-2 py-0.5 text-xs font-semibold text-primary">
          {bottomText}
        </p>
      )}
    </button>
  );
}
