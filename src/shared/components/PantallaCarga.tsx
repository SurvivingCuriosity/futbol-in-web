import Image from "next/image";
import { useTranslations } from "next-intl";

// Pantalla completa mientras se comprueba la sesión o se redirige: nunca se pinta contenido protegido a medias.
export function PantallaCarga() {
  const t = useTranslations("common.estados");
  return (
    <div role="status" aria-label={t("cargando")} className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950">
      <Image src="/futbolin-logo.svg" alt="" width={64} height={80} priority className="animate-pulse" />
    </div>
  );
}
