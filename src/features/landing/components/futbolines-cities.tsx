import { ciudades } from "@/src/shared/assets/ciudades/ciudades";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";
import { slugify } from "../../ciudades/localidades";

// Forma de cada tarjeta, por posición. En móvil solo cambian de ancho.
const BENTO = [
  "col-span-2 md:row-span-2", // grande 2x2
  "md:row-span-2", // alta
  "",
  "",
  "col-span-2", // ancha
  "md:row-span-2",
  "md:row-span-2",
  "",
  "",
  "col-span-2",
  "",
  "col-span-2 md:col-span-1",
];

export const FutbolinesCities = () => {
  const t = useTranslations("landing.cities");
  return (
    <section id="cities" className="py-24 relative">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
            {t("title")}
          </h2>
          <p className="text-xl text-muted-foreground text-pretty">
            {t("subtitle")}
          </p>
        </div>

        {/* Bento: 4 columnas en escritorio (5 filas exactas con 12 tarjetas), 2 en móvil */}
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] md:auto-rows-[190px] grid-flow-dense gap-3 md:gap-4">
          {ciudades.map((city, index) => {
            const grande = BENTO[index % BENTO.length].startsWith("col-span-2") && index !== 11;
            return (
              <Link
                href={`/ciudad/${slugify(city.name)}`}
                key={city.name}
                className={`relative overflow-hidden rounded-3xl flex items-end group border border-neutral-800 hover:border-primary transition-colors duration-300 ${BENTO[index % BENTO.length]}`}
              >
                <Image
                  src={city.image}
                  alt={t("imageAlt", { city: city.name })}
                  fill
                  sizes={grande ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/30 to-transparent" />
                <p className="relative z-10 p-4 md:p-5 leading-tight">
                  <span className="block text-xs md:text-sm text-neutral-300">{t("tablesIn")}</span>
                  <span className={`block font-bold text-white group-hover:text-primary transition-colors ${grande ? "text-2xl md:text-4xl" : "text-xl md:text-2xl"}`}>
                    {city.name}
                  </span>
                </p>
                <span className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950/70 text-white opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" aria-hidden>
                  →
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
