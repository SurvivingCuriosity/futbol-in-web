import { Localidad } from "../localidades";
import { Link } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";

export function CityHero({ city }: { city: Localidad }) {
  const t = useTranslations("seo.ciudad.hero");
  return (
    <section className="relative w-full py-12 md:mt-12 flex items-center justify-center overflow-hidden min-h-[500px]">
      {/* Background Image */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: city.image ? `url('${city.image.src}')` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "top",
        }}
      >
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-linear-to-b from-neutral-950 via-neutral-950/50 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center max-w-4xl">
        <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold text-foreground mb-10 leading-none my-10 text-shadow-sm text-shadow-black">
          {t.rich("titulo", {
            name: city.name,
            prefijo: (c) => <span className="whitespace-nowrap ">{c}</span>,
            nombre: (c) => <span className="block text-accent mt-2 text-5xl md:text-6xl lg:text-8xl">{c}</span>,
          })}
        </h1>
        <p className="text-lg md:text-xl text-neutral-200 mb-10 text-shadow-sm text-shadow-black">
          {t("descripcion", {
            count: city.futbolines.length,
            lugar: city.name + (city.tipo === "municipio" && city.provincia !== city.name ? ` (${city.provincia})` : ""),
          })}
        </p>

        <Link href={'#mapa-ciudad'}>
        <button className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-8 py-4 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity">
          {t("cta")}
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
          </svg>
        </button>
              </Link>
      </div>

      {city.credito && (
        <p className="absolute bottom-2 right-3 z-10 text-xs text-neutral-400">
          {t.rich("credito", {
            autor: city.credito.autor,
            enlaceAutor: (c) => (
              <a href={city.credito!.autorUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-neutral-200">
                {c}
              </a>
            ),
            unsplash: (c) => (
              <a href={city.credito!.fotoUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-neutral-200">
                {c}
              </a>
            ),
          })}
        </p>
      )}
    </section>
  );
}
