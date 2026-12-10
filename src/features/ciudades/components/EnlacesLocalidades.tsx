import { useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";
import { Localidad } from "../localidades";

// Enlaces de texto a todas las páginas de provincia/municipio: es lo que permite a Google descubrirlas.
export function EnlacesLocalidades({ localidades, actual }: { localidades: Localidad[]; actual?: Localidad }) {
  const t = useTranslations("seo");
  const provincias = localidades.filter((l) => l.tipo === "provincia");
  const municipios = actual
    ? localidades.filter((l) => l.tipo === "municipio" && l.provincia === actual.provincia && l.slug !== actual.slug)
    : [];

  const lista = (items: Localidad[]) => (
    <ul className="flex flex-wrap gap-2">
      {items.map((l) => (
        <li key={l.slug}>
          <Link
            href={`/ciudad/${l.slug}`}
            className="inline-block rounded-full border border-neutral-800 px-3 py-1 text-sm text-neutral-300 hover:border-primary hover:text-primary transition-colors"
          >
            {t("comun.futbolinesEn", { name: l.name })} <span className="text-neutral-500">({l.futbolines.length})</span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <section id="provincias" className="py-16">
      <div className="container mx-auto px-4 space-y-10">
        {municipios.length > 0 && actual && (
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-6">{t("ciudad.enlaces.municipios", { provincia: actual.provincia })}</h2>
            {lista(municipios)}
          </div>
        )}
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-6">{t("ciudad.enlaces.provincias")}</h2>
          {lista(provincias)}
        </div>
      </div>
    </section>
  );
}
