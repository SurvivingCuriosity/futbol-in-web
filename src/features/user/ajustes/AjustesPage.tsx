"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { AjusteNotificaciones } from "@/src/features/notificaciones/AjusteNotificaciones";
import { Link } from "@/src/i18n/navigation";
import { GoBackWrapper } from "@/src/shared/components/GoBackWrapper";
import { SelectorIdioma } from "@/src/shared/components/SelectorIdioma";
import { AuthProvider } from "futbol-in-core/enum";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

const fila = "flex min-h-12 items-center justify-between gap-3 px-4 py-2 hover:bg-neutral-900";

/** Lo que no es el perfil que ven los demás: avisos, idioma y la cuenta */
export function AjustesPage() {
  const t = useTranslations("user.ajustes");
  const te = useTranslations("user.editar");
  const ti = useTranslations("common.idioma");
  const { user } = useAuth();

  return (
    <GoBackWrapper heading={te("miPerfil")}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-3 md:mt-12">
        <h1 className="text-2xl font-bold text-primary">{t("titulo")}</h1>

        <AjusteNotificaciones />

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
          <span className="font-semibold text-white">{ti("etiqueta")}</span>
          <SelectorIdioma />
        </div>

        <section aria-labelledby="ajustes-cuenta">
          <h2 id="ajustes-cuenta" className="mb-2 px-1 text-sm font-medium text-neutral-400">{t("cuenta")}</h2>
          <div className="divide-y divide-neutral-800 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950/60">
            {/* Con Google, el correo y la contraseña son los de Google */}
            {user?.provider !== AuthProvider.GOOGLE && (
              <>
                <Link href="/app/perfil/editar/email" className={fila}>
                  {te("cambiarEmail")}
                  <ChevronRight aria-hidden="true" className="size-5 text-neutral-500" />
                </Link>
                <Link href="/app/perfil/editar/pass" className={fila}>
                  {te("cambiarContrasena")}
                  <ChevronRight aria-hidden="true" className="size-5 text-neutral-500" />
                </Link>
              </>
            )}
            <Link href="/app/perfil/eliminar" className={`${fila} text-red-400`}>
              {te("eliminarCuenta")}
              <ChevronRight aria-hidden="true" className="size-5" />
            </Link>
          </div>
        </section>
      </div>
    </GoBackWrapper>
  );
}
