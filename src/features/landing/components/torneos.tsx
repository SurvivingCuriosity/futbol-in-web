import { Link } from "@/src/i18n/navigation";
import { ArrowRight, Megaphone, Network, Zap } from "lucide-react";
import { useTranslations } from "next-intl";

const puntos = [
  { icon: Network, key: "sorteo" },
  { icon: Megaphone, key: "mesas" },
  { icon: Zap, key: "vivo" },
] as const;

// La única franja naranja de la portada: la clase "torneos" cambia el acento (ver globals.css).
export function TorneosSeccion() {
  const t = useTranslations("torneos.portada");
  return (
    <section id="torneos" className="torneos scroll-mt-16 border-y border-accent/20 bg-accent/5 py-24">
      <div className="container mx-auto px-4">
        <div className="mb-12 max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">{t("etiqueta")}</p>
          <h2 className="mb-6 text-4xl font-bold text-balance md:text-5xl">
            {t.rich("titulo", { accent: (c) => <span className="text-accent">{c}</span> })}
          </h2>
          <p className="text-xl text-muted-foreground text-pretty">{t("subtitulo")}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {puntos.map(({ icon: Icono, key }) => (
            <div key={key} className="rounded-2xl border border-border bg-card p-8">
              <div className="mb-6 inline-flex rounded-xl bg-accent/10 p-3 text-accent">
                <Icono className="h-6 w-6" />
              </div>
              <h3 className="mb-3 text-xl font-semibold">{t(`${key}Titulo`)}</h3>
              <p className="leading-relaxed text-muted-foreground">{t(`${key}Texto`)}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <Link
            href="/torneos"
            className="flex h-14 items-center rounded-xl bg-accent px-8 text-lg font-semibold text-accent-foreground hover:bg-accent/90"
          >
            {t("explorar")}
          </Link>
          <Link href="/torneos#como-funcionan" className="flex h-11 items-center gap-2 font-semibold text-accent hover:underline">
            {t("comoFuncionan")}
            <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
