import { EnlacesLocalidades } from "@/src/features/ciudades/components/EnlacesLocalidades";
import { Localidad, slugify } from "@/src/features/ciudades/localidades";
import { Footer } from "@/src/features/landing/components/footer";
import { MapaLandingClient } from "@/src/features/landing/components/MapaLanding";
import { ImagenFondoFutbolin } from "@/src/shared/components/ImagenFondoFutbolin";
import { LogoFutbolin } from "@/src/shared/components/LogoFutbolin";
import { Link } from "@/src/i18n/navigation";
import { BarLanding, barPath } from "../bares";

export function LandingBarPage({
  bar,
  cercanos,
  localidades,
}: {
  bar: BarLanding;
  cercanos: BarLanding[];
  localidades: Localidad[];
}) {
  const n = bar.futbolines.length;
  const comoLlegar = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${bar.nombre} ${bar.municipio}`
  )}&query_place_id=${bar.googlePlaceId}`;

  return (
    <main className="min-h-screen">
      <section className="container mx-auto px-4 pt-28 pb-10 max-w-5xl">
        <nav aria-label="Migas de pan" className="text-sm text-neutral-400 mb-6 flex flex-wrap gap-x-2">
          <Link href="/" className="hover:text-accent">Inicio</Link>
          <span>›</span>
          <Link href={`/ciudad/${slugify(bar.provincia)}`} className="hover:text-accent">
            Futbolines en {bar.provincia}
          </Link>
          {slugify(bar.municipio) !== slugify(bar.provincia) && (
            <>
              <span>›</span>
              <Link href={`/ciudad/${slugify(bar.municipio)}`} className="hover:text-accent">
                {bar.municipio}
              </Link>
            </>
          )}
        </nav>

        <p className="text-accent font-semibold tracking-widest uppercase text-sm mb-3">
          Futbolín en {bar.municipio}
        </p>
        <h1 className="text-4xl md:text-6xl font-bold text-balance mb-4">{bar.nombre}</h1>
        <p className="text-lg text-neutral-300">
          {bar.direccion} · {bar.municipio}
          {bar.provincia !== bar.municipio ? ` (${bar.provincia})` : ""}
        </p>
        <p className="text-neutral-400 mt-2">
          {n === 1 ? "Hay 1 futbolín" : `Hay ${n} futbolines`} en este local. Mira la marca de cada mesa y cómo llegar.
        </p>

        <div className="flex flex-wrap gap-3 mt-8">
          <a
            href={comoLlegar}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            Cómo llegar →
          </a>
          <Link
            href="/descargar"
            className="inline-flex items-center gap-2 border-2 border-accent text-accent px-6 py-3 rounded-xl font-semibold hover:bg-accent/10 transition-colors"
          >
            Descarga la app y reta a jugadores
          </Link>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-12 max-w-5xl">
        <h2 className="text-2xl md:text-3xl font-bold mb-6">
          {n === 1 ? "El futbolín" : "Los futbolines"} de {bar.nombre}
        </h2>
        <ul className="grid md:grid-cols-2 gap-4">
          {bar.futbolines.map((f) => (
            <li key={f.id} className="relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950">
              <ImagenFondoFutbolin tipo={f.tipoFutbolin} />
              <div className="relative p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <LogoFutbolin tipo={f.tipoFutbolin} size={44} />
                  <div>
                    <p className="text-xl font-bold text-white leading-tight">Futbolín {f.tipoFutbolin}</p>
                    <p className="text-sm text-neutral-300">Distribución {f.distribucion}</p>
                  </div>
                </div>
                {f.comentarios && <p className="text-sm text-neutral-200">“{f.comentarios}”</p>}
                {f.updatedAt && (
                  <p className="text-xs text-neutral-400">
                    Actualizado el{" "}
                    {new Date(f.updatedAt).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" })}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p className="text-sm text-neutral-400 mt-4">
          ¿Ha cambiado algo o ya no está?{" "}
          <Link href={`/app/bar/${bar.id}`} className="text-accent hover:underline">
            Avísanos desde la app
          </Link>
          .
        </p>
      </section>

      <section className="container mx-auto px-4 pb-12 max-w-5xl">
        <h2 className="text-2xl md:text-3xl font-bold mb-6">Dónde está</h2>
        <div className="relative w-full h-[380px] rounded-2xl overflow-hidden border border-neutral-800">
          <MapaLandingClient
            markers={bar.futbolines}
            focusCoords={{ lat: bar.coords[1], lng: bar.coords[0] }}
          />
        </div>
      </section>

      {cercanos.length > 0 && (
        <section className="container mx-auto px-4 pb-4 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Más futbolines en {bar.municipio}</h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {cercanos.map((b) => (
              <li key={b.id}>
                <Link
                  href={barPath(b)}
                  className="flex items-center gap-3 rounded-xl border border-neutral-800 p-3 hover:border-accent transition-colors"
                >
                  <LogoFutbolin tipo={b.futbolines[0].tipoFutbolin} size={32} />
                  <span className="min-w-0">
                    <span className="block font-semibold truncate">{b.nombre}</span>
                    <span className="block text-sm text-neutral-400 truncate">
                      {b.futbolines[0].tipoFutbolin} · {b.municipio}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <EnlacesLocalidades localidades={localidades} />
      <Footer />
    </main>
  );
}
