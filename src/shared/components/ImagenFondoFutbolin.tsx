import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { etiquetaEnum } from "@/src/i18n/enums";

import { TipoFutbolin } from "futbol-in-core/enum";

export const fondosFutbolines: Record<TipoFutbolin, string> = {
  [TipoFutbolin.INFINITY]: "/fondos/infinity.jpg",
  [TipoFutbolin.MADERA]: "/fondos/madera.jpg",
  [TipoFutbolin.CORDOBA]: "/fondos/madera.jpg",
  [TipoFutbolin.PRESAS_EVO]: "/fondos/presas_evo.jpg",
  [TipoFutbolin.PRESAS]: "/fondos/presas.jpg",
  [TipoFutbolin.TSUNAMI]: "/fondos/tsunami.jpg",
  [TipoFutbolin.REM]: "/fondos/desconocido.avif",
  [TipoFutbolin.TECNO]: "/fondos/desconocido.avif",
  [TipoFutbolin.DESCONOCIDO]: "/fondos/desconocido.avif",
  [TipoFutbolin.CUALQUIERA]: "/fondos/desconocido.avif",
};

export const defaultLogoFutbolin = "/futbolines/desconocido_200x200.png";

export function ImagenFondoFutbolin({
  tipo,
  isSelected = false,
}: {
  tipo: TipoFutbolin;
  isSelected?: boolean;
}) {
  const t = useTranslations("common.futbolin");
  const locale = useLocale();
  const src = fondosFutbolines[tipo] || defaultLogoFutbolin;

  return (
    <div className="absolute right-0 top-0 h-full w-auto pointer-events-none">
      <div className="relative h-full w-full">
        <Image
          src={src}
          alt={t("altFondo", { tipo: etiquetaEnum(tipo, locale) })}
          width={300}
          height={300}
          className="object-contain ml-auto h-auto"
          priority={false}
        />
        <div
          className={`absolute inset-0 bg-linear-to-r ${
            isSelected
              ? "from-neutral-900 via-neutral-900/90"
              : "from-neutral-950 via-neutral-950/90"
          }  to-transparent`}
        />
      </div>
    </div>
  );
}
