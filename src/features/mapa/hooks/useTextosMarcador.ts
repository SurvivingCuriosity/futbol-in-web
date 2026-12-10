import { etiquetaEnum } from "@/src/i18n/enums";
import { TipoFutbolin } from "futbol-in-core/enum";
import { useLocale, useTranslations } from "next-intl";
import { useCallback } from "react";

export interface TextosMarcador {
  logo: string;
  incidencias: string;
}

// Los marcadores se pintan como HTML fuera de React: los textos traducidos se les pasan desde aquí.
export function useTextosMarcador() {
  const t = useTranslations("mapa.marcador");
  const locale = useLocale();

  return useCallback(
    (tipo: TipoFutbolin): TextosMarcador => ({
      logo: t("logoAlt", { marca: etiquetaEnum(tipo, locale) }),
      incidencias: t("incidenciasAbiertas"),
    }),
    [t, locale]
  );
}
