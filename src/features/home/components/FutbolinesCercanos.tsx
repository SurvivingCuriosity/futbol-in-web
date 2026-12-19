"use client";

import { useGetNearestFutbolines } from "@/src/features/home/hooks/useNearestFutbolines";
import { formatDistance } from "@/src/features/home/utils/formatDistance";
import { Link, useRouter } from "@/src/i18n/navigation";
import { CarruselFutbolinesSkeleton } from "@/src/shared/components/Skeleton";
import { CELDA, REJILLA } from "@/src/shared/components/TarjetaFutbolin/rejilla";
import { TarjetaFutbolin } from "@/src/shared/components/TarjetaFutbolin/TarjetaFutbolin";
import { useLocale, useTranslations } from "next-intl";
import { Aviso, Seccion } from "./Seccion";

const boton = "inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.98]";

export const FutbolinesCercanos = ({ cantidad = 6 }: { cantidad?: number }) => {
  const router = useRouter();
  const t = useTranslations("home.cercanos");
  const locale = useLocale();
  const { nearestFutbolines, distancesInMeters, isLoading, error, permissionStatus, requestLocation } =
    useGetNearestFutbolines(cantidad);

  const contenido = (() => {
    if (permissionStatus === "denied") return <Aviso titulo={t("ubicacionBloqueada")} texto={t("ubicacionBloqueadaAyuda")} />;
    if (permissionStatus === "unavailable") return <Aviso titulo={t("sinGeolocalizacion")} texto={t("sinGeolocalizacionAyuda")} />;
    if (isLoading || permissionStatus === "unknown") return <CarruselFutbolinesSkeleton />;

    if (error) {
      return (
        <Aviso
          titulo={t("errorTitulo")}
          texto={t("errorUbicacion")}
          accion={
            <button onClick={() => requestLocation?.()} className={`${boton} bg-neutral-800 text-neutral-100 hover:bg-neutral-700`}>
              {t("reintentar")}
            </button>
          }
        />
      );
    }

    if (permissionStatus === "prompt") {
      return (
        <Aviso
          texto={t("pedirUbicacion")}
          accion={
            <button onClick={() => requestLocation?.()} className={`${boton} bg-primary text-neutral-950 hover:bg-primary/90`}>
              {t("activarUbicacion")}
            </button>
          }
        />
      );
    }

    if (!nearestFutbolines.length) return <Aviso texto={t("vacio")} />;

    return (
      <ul className={REJILLA}>
        {nearestFutbolines.map((f, index) => (
          <li key={f.id} className={CELDA}>
            <TarjetaFutbolin
              futbolin={f}
              onClick={() => router.push(`/app/bar/${f.id}`)}
              bottomText={t("estaA", { distancia: formatDistance(distancesInMeters[index], locale) })}
            />
          </li>
        ))}
      </ul>
    );
  })();

  return (
    <Seccion
      titulo={t("titulo")}
      enlace={
        <Link href="/app/mapa" className="shrink-0 rounded text-sm font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary">
          {t("verMapa")}
        </Link>
      }
    >
      {contenido}
    </Seccion>
  );
};
