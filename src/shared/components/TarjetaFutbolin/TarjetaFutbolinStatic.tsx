import { faBuilding, faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { SpotDTO } from "futbol-in-core/types";
import { useLocale } from "next-intl";
import { etiquetaEnum } from "@/src/i18n/enums";
import { cn } from "../../utils/cn";
import { ImagenFondoFutbolin } from "../ImagenFondoFutbolin";
import { LogoFutbolin } from "../LogoFutbolin";

export function TarjetaFutbolinStatic({
  futbolin,
  bottomText = "",
}: {
  futbolin: SpotDTO;
  bottomText?: string;
}) {
  const locale = useLocale();
  if (!futbolin) return null;

  const ciudad =
    futbolin.ciudad.split(",")[0].trim() ===
    futbolin.ciudad.split(",")[1].trim()
      ? futbolin.ciudad.split(",")[0]
      : `${futbolin.ciudad}`;

  return (
    <div
      className={cn(
        "w-full relative flex flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 text-left"
      )}
    >
      <ImagenFondoFutbolin tipo={futbolin.tipoFutbolin} />

      {/* Contenido */}
      <div className="relative flex flex-col gap-1 p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <LogoFutbolin tipo={futbolin.tipoFutbolin} size={32} />
          <p className="text-lg font-bold text-white leading-tight">
            {etiquetaEnum(futbolin.tipoFutbolin, locale)}
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <FontAwesomeIcon icon={faMapMarkerAlt} width={20} height={20}/>
          <span className="truncate">{ciudad}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-neutral-400">
          <FontAwesomeIcon icon={faBuilding} width={20} height={20} />
          <span className="truncate w-52">{futbolin.nombre}</span>
        </div>
      </div>
      {bottomText && (
        <p className="text-primary font-semibold mt-0 m-2 p-1 px-2 bg-neutral-950/80 rounded w-fit text-xs z-20">
          {bottomText}
        </p>
      )}
    </div>
  );
}
