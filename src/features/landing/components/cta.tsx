import { ArrowRight, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/src/i18n/navigation";

interface CTAProps {
  city?: string;
}

export function CTA({ city }: CTAProps) {
  const t = useTranslations("landing.cta");
  const accent = (c: React.ReactNode) => <span className="text-accent">{c}</span>;
  return (
    <section id="descargar" className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="relative rounded-3xl overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-linear-to-br from-accent/20 via-accent/10 to-transparent" />
          <div className="absolute inset-0 bg-[url('/foosball-pattern-texture.jpg')] opacity-5" />

          {/* Content */}
          <div className="relative z-10 px-8 md:px-16 py-18 md:py-28">
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <h2 className="text-4xl md:text-6xl font-bold text-balance leading-tight">
                {city ? t.rich("titleCity", { city, accent }) : t("title")}
              </h2>

              <p className="text-xl text-muted-foreground text-pretty">
                {t("subtitle")}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <Link
                  href="/descargar"
                  className="rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-lg px-8 h-14 group flex items-center"
                >
                  <Smartphone className="w-5 h-5 mr-2" />
                  {t("download")}
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                <button className="rounded-xl border-accent/30 hover:bg-accent/10 text-lg px-8 h-14 bg-transparent">
                  {t("demo")}
                </button>
              </div>

              {/* App Badges */}
              <div className="flex items-center justify-center gap-4 pt-8">
                <div className="px-6 py-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border">
                  <p className="text-sm text-muted-foreground">
                    {t("platforms")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
