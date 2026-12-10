import { useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";
import { barPath, buildBares, findBar } from "../../bares/bares";
import { Localidad } from "../localidades";
import { TarjetaFutbolinStatic } from "@/src/shared/components/TarjetaFutbolin/TarjetaFutbolinStatic";
import { SpotDTO } from "futbol-in-core/types";
import { MapaLandingClient } from "../../landing/components/MapaLanding";

interface CityFoosballMapProps {
  ciudad: Localidad;
  futbolines?: SpotDTO[];
}

export function MapaCiudad({ ciudad, futbolines }: CityFoosballMapProps) {
  const t = useTranslations("seo");
  const bares = buildBares(futbolines ?? []);
  return (
    <section id="mapa-ciudad" className="py-16 bg-background/50 backdrop-blur-sm border-y border-border">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-3">
            <span className="text-balance">{t("ciudad.mapa.titulo", { name: ciudad.name })}</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            {t("ciudad.mapa.subtitulo", { name: ciudad.name })}
          </p>
        </div>

        {futbolines && futbolines?.length > 0 ? (
          <div className="grid grid-rows-2 md:grid-cols-2 md:grid-rows-1 lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2 min-h-[300px]">
              <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl h-full">
                <MapaLandingClient
                  markers={futbolines || []}
                  {...(ciudad.tipo === "provincia"
                    ? { initialCenter: { lat: ciudad.coords[1], lng: ciudad.coords[0] }, zoom: 9 }
                    : { focusCoords: { lat: ciudad.coords[1], lng: ciudad.coords[0] } })}
                />

                {/* Location Badge */}
                <div className="z-20 absolute bottom-4 left-4 px-4 py-2 rounded-full bg-card/90 backdrop-blur-sm border border-border flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-sm font-medium">{ciudad.name}</span>
                </div>
              </div>
            </div>

            {/* Locations List */}
            <div className="space-y-3">
              <h3 className="text-xl font-semibold text-foreground mb-4">
                {t("comun.disponibles")}
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {futbolines?.map((f) => (
                  <Link key={f.id} href={barPath(findBar(bares, f.id)!)} className="block">
                    <TarjetaFutbolinStatic futbolin={f} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p>{t("ciudad.mapa.vacio")}</p>
        )}
      </div>
    </section>
  );
}
