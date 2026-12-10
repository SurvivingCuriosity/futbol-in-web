import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import Image from "next/image";
import { Link } from "@/src/i18n/navigation";
import { SelectorIdioma } from "@/src/shared/components/SelectorIdioma";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("landing.footer");
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid sm:grid-cols-2 md:grid-cols-5 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Link href={"#top"} className="flex items-center gap-2">
                <Image
                  src="/futbolin-logo.svg"
                  width={32}
                  height={32}
                  alt={t("logoAlt")}
                />
                <span className="text-2xl font-bold">Futbol-in</span>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("tagline")}
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-semibold mb-4">{t("product")}</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/#caracteristicas"
                  className="hover:text-accent transition-colors"
                >
                  {t("features")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-accent transition-colors"
                >
                  {t("howItWorks")}
                </Link>
              </li>
              <li>
                <Link
                  href="/#ranking"
                  className="hover:text-accent transition-colors"
                >
                  {t("ranking")}
                </Link>
              </li>
              <li>
                <Link
                  href="/descargar"
                  className="hover:text-accent transition-colors"
                >
                  {t("download")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4">{t("tables")}</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {[
                ["Madrid", "madrid"],
                ["Barcelona", "barcelona"],
                ["Sevilla", "sevilla"],
                ["Salamanca", "salamanca"],
                ["A Coruña", "a-coruna"],
              ].map(([nombre, slug]) => (
                <li key={slug}>
                  <Link href={`/ciudad/${slug}`} className="hover:text-accent transition-colors">
                    {t("tablesIn", { city: nombre })}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#provincias" className="hover:text-accent transition-colors">
                  {t("allProvinces")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">{t("company")}</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/nosotros"
                  className="hover:text-accent transition-colors"
                >
                  {t("about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/contacto"
                  className="hover:text-accent transition-colors"
                >
                  {t("contact")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">{t("legal")}</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/privacidad"
                  className="hover:text-accent transition-colors"
                >
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link
                  href="/terminos"
                  className="hover:text-accent transition-colors"
                >
                  {t("terms")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <p className="text-sm text-muted-foreground">{t("copyright")}</p>
            <SelectorIdioma />
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            <Link
              aria-label={t("instagram")}
              href="https://www.instagram.com/futbolinapp/"
              target="_blank"
              className="w-10 h-10 rounded-lg bg-secondary hover:bg-accent/10 flex items-center justify-center transition-colors"
            >
              <Instagram className="w-5 h-5" />
            </Link>
            <Link
              aria-label={t("linkedin")}
              href="https://www.linkedin.com/company/futbolinapp"
              target="_blank"
              className="w-10 h-10 rounded-lg bg-secondary hover:bg-accent/10 flex items-center justify-center transition-colors"
            >
              <Linkedin className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
