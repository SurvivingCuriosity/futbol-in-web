"use client";
import { useAuth } from "@/src/features/auth/context/AuthContext";
import { PantallaCarga } from "@/src/shared/components/PantallaCarga";
import { BottomNav } from "@/src/shared/components/BottomNav/BottomNav";
import { sincronizarPush } from "@/src/features/notificaciones/push";
import { AvisoPerfil } from "@/src/features/zona/AvisoPerfil";
import { UserStatus } from "futbol-in-core/enum";
import Image from "next/image";
import { usePathname, useRouter } from "@/src/i18n/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/src/shared/utils/cn";

const MENU_PLEGADO = "menu-plegado";
const suscribir = (avisar: () => void) => {
  window.addEventListener("storage", avisar);
  window.addEventListener(MENU_PLEGADO, avisar);
  return () => {
    window.removeEventListener("storage", avisar);
    window.removeEventListener(MENU_PLEGADO, avisar);
  };
};

/** El menú lateral plegado o no: se recuerda en el navegador y va a la par entre pestañas */
const useMenuPlegado = () => {
  const plegada = useSyncExternalStore(suscribir, () => localStorage.getItem(MENU_PLEGADO) === "1", () => false);
  const [animada, setAnimada] = useState(false);
  const alternar = () => {
    setAnimada(true);
    localStorage.setItem(MENU_PLEGADO, plegada ? "0" : "1");
    window.dispatchEvent(new Event(MENU_PLEGADO));
  };
  return { plegada, animada, alternar };
};

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { loading, user, token } = useAuth();
  const router = useRouter();
  const { plegada, animada, alternar } = useMenuPlegado();
  // Con los avisos ya activados en este navegador, que lleguen a la cuenta que ha entrado
  useEffect(() => {
    if (token) sincronizarPush(token);
  }, [token]);

  const shouldRedirectConfirmEmail =
    !loading && user?.status === UserStatus.MUST_CONFIRM_EMAIL;

    const shouldRedirectCreateUsername =
    !loading && user?.status === UserStatus.MUST_CREATE_USERNAME;

  useEffect(() => {
    if (shouldRedirectConfirmEmail) router.replace("/app/confirmar-email");
    if (shouldRedirectCreateUsername) router.replace("/app/set-username");
  }, [shouldRedirectConfirmEmail, router, pathname, shouldRedirectCreateUsername]);

  // Onboarding pendiente: no se pinta la pantalla mientras se redirige
  if (shouldRedirectConfirmEmail || shouldRedirectCreateUsername) return <PantallaCarga />;

  return (
    <div className="flex h-svh flex-col md:flex-row-reverse bg-neutral-950 text-white">
      <ImagenFondoFixed plegada={plegada} animada={animada} />
      {/* Con el aviso arriba, las pantallas que miden el alto de la ventana (h-svh) pasan a medir el hueco que queda */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden z-2 [&:has(>aside)_.h-svh]:h-full!">
        <AvisoPerfil />
        <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
      </main>

      <footer className="shrink-0 border-t border-neutral-800 bg-neutral-900 pb-[env(safe-area-inset-bottom)] z-2 md:border-t-0 md:border-r">
        <BottomNav plegada={plegada} animada={animada} onPlegar={alternar} />
      </footer>
    </div>
  );
}

/** El fondo va centrado en lo que queda a la derecha del menú, así que se mueve con él */
const ImagenFondoFixed = ({ plegada, animada }: { plegada: boolean; animada: boolean }) => {
  const t = useTranslations("home.layout");
  return (
    <div
      className={cn(
        "fixed bottom-16 md:bottom-0 md:right-1/2",
        plegada ? "md:translate-x-[calc(50%+36px)]" : "md:translate-x-[calc(50%+116px)]",
        animada && "md:transition-[translate] md:duration-300 md:ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
      )}
    >
      <Image
        src={"/fondo-tsunami.jpg"}
        alt={t("fondoAlt")}
        width={960}
        height={540}
        className="object-contain grayscale mx-auto blur-[2px] pt-3"
        priority={false}
        loading="eager"
      />
      <div className="absolute inset-0 bg-linear-to-t from-neutral-950/80 via-neutral-950/90 to-neutral-950" />
      <div className="hidden sm:block absolute inset-0 bg-linear-to-r from-neutral-950 via-neutral-950/10  to-transparent" />
      <div className="hidden sm:block absolute inset-0 bg-linear-to-l from-neutral-950 via-neutral-950/10 to-transparent" />
    </div>
  );
};
