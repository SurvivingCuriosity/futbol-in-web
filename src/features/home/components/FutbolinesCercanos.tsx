"use client";

import { useRouter } from "@/src/i18n/navigation";
import { TarjetaFutbolin } from "@/src/shared/components/TarjetaFutbolin/TarjetaFutbolin";
import { useGetNearestFutbolines } from "@/src/features/home/hooks/useNearestFutbolines";
import { CarruselFutbolinesSkeleton } from "@/src/shared/components/Skeleton";
import { formatDistance } from "@/src/features/home/utils/formatDistance";
import { useLocale, useTranslations } from "next-intl";

export const FutbolinesCercanos = ({ cantidad = 5 }: { cantidad?: number }) => {
  const router = useRouter();
  const t = useTranslations("home.cercanos");
  const locale = useLocale();
  const {
    nearestFutbolines,
    distancesInMeters,
    isLoading,
    error,
    permissionStatus,
    requestLocation,
  } = useGetNearestFutbolines(cantidad);

  const content = (() => {
    if (permissionStatus === "denied") {
      return (
        <div className="flex flex-col items-center p-6 text-center gap-1">
          <p className="text-neutral-300 font-medium">{t("ubicacionBloqueada")}</p>
          <p className="text-sm text-neutral-500">
            {t("ubicacionBloqueadaAyuda")}
          </p>
        </div>
      );
    }

    if (permissionStatus === "unavailable") {
      return (
        <div className="flex flex-col items-center p-6 text-center gap-1">
          <p className="text-neutral-300 font-medium">
            {t("sinGeolocalizacion")}
          </p>
          <p className="text-sm text-neutral-500">
            {t("sinGeolocalizacionAyuda")}
          </p>
        </div>
      );
    }

    if (isLoading || permissionStatus === "unknown") {
      return (
        <CarruselFutbolinesSkeleton />
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center p-6 text-center gap-1">
          <p className="text-neutral-300 font-medium">{t("errorTitulo")}</p>
          <p className="text-sm text-neutral-500">
            {t("errorUbicacion")}
          </p>
          <button
            onClick={() => requestLocation?.()}
            className="mt-3 px-4 py-2 text-sm bg-neutral-800 text-neutral-200 font-medium rounded-lg hover:bg-neutral-700 transition-colors"
          >
            {t("reintentar")}
          </button>
        </div>
      );
    }

    if (permissionStatus === "prompt") {
      return (
        <div className="flex flex-col items-center p-6 text-center gap-2">
          <p className="text-neutral-400">
            {t("pedirUbicacion")}
          </p>
          <button
            onClick={() => requestLocation?.()}
            className="px-4 py-2 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 active:scale-95 transition-all"
          >
            {t("activarUbicacion")}
          </button>
        </div>
      );
    }

    if (!nearestFutbolines.length) {
      return (
        <p className="text-center p-6 text-neutral-500 text-sm">
          {t("vacio")}
        </p>
      );
    }

    return (
      <ul className="flex gap-2 items-center overflow-x-auto snap-x snap-mandatory pb-2">
        {nearestFutbolines.map((f, index) => (
          <div key={f.id} className="shrink-0 md:w-4/12 w-11/12 snap-center">
            <TarjetaFutbolin
              futbolin={f}
              onClick={() => router.push(`/app/bar/${f.id}`)}
              bottomText={t("estaA", { distancia: formatDistance(distancesInMeters[index], locale) })}
            />
          </div>
        ))}
      </ul>
    );
  })();

  return (
    <div className="mb-4 md:mb-8 flex flex-col md:p-6 md:bg-neutral-900 md:rounded-2xl">
      <h2 className="text-primary text-2xl font-bold mb-2">
        {t("titulo")}
      </h2>
      {content}
    </div>
  );
};
