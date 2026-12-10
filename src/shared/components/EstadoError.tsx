"use client";

import { useTranslations } from "next-intl";

// Error legible con reintento, en lugar de volcar el objeto Error en pantalla.
export function EstadoError({
  mensaje,
  onRetry,
}: {
  mensaje?: string;
  onRetry?: () => void;
}) {
  const t = useTranslations("common.estados");
  return (
    <div role="alert" className="flex flex-col items-center p-10 text-center gap-1">
      <p className="text-neutral-300 font-medium">{t("algoHaIdoMal")}</p>
      <p className="text-sm text-neutral-500">{mensaje ?? t("errorPantalla")}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 px-4 py-2 text-sm bg-neutral-800 text-neutral-200 font-medium rounded-lg hover:bg-neutral-700 transition-colors"
        >
          {t("reintentar")}
        </button>
      )}
    </div>
  );
}
