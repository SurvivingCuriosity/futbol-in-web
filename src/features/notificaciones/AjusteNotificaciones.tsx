"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { Button } from "@/src/shared/components/ui/button";
import { Bell, BellOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { activarPush, desactivarPush, EstadoPush, estadoPush } from "./push";

/** Ajuste de notificaciones de este navegador: activarlas, desactivarlas o saber por qué no se puede */
export function AjusteNotificaciones() {
  const t = useTranslations("common.notificaciones");
  const { token } = useAuth();
  const [estado, setEstado] = useState<EstadoPush | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    let vivo = true;
    estadoPush()
      .catch((): EstadoPush => "no-soportado")
      .then((e) => vivo && setEstado(e));
    return () => {
      vivo = false;
    };
  }, []);

  const cambiar = async () => {
    if (!token) return;
    setOcupado(true);
    setFallo(false);
    try {
      setEstado(await (estado === "activo" ? desactivarPush(token) : activarPush(token)));
    } catch {
      setFallo(true);
    } finally {
      setOcupado(false);
    }
  };

  const activo = estado === "activo";
  const sePuede = estado === "activo" || estado === "apagado";
  return (
    <section aria-labelledby="ajuste-notificaciones" className="my-2 rounded-2xl border border-neutral-800 bg-neutral-950/60 p-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-56">
          <h3 id="ajuste-notificaciones" className="flex items-center gap-2 font-semibold text-white">
            {activo ? <Bell aria-hidden="true" className="size-5 text-primary" /> : <BellOff aria-hidden="true" className="size-5 text-neutral-500" />}
            {t("titulo")}
          </h3>
          <p className="mt-1 text-sm text-neutral-400">{t("texto")}</p>
        </div>
        {sePuede && (
          <Button
            type="button"
            variant={activo ? "outline" : "default"}
            aria-pressed={activo}
            disabled={ocupado}
            onClick={cambiar}
            className={activo ? "h-11 rounded-full border-neutral-700 bg-transparent px-5 text-white hover:bg-neutral-900 hover:text-white dark:border-neutral-700 dark:bg-transparent" : "h-11 rounded-full px-5 font-semibold"}
          >
            {activo ? t("desactivar") : t("activar")}
          </Button>
        )}
      </div>
      {/* Siempre montado: así el lector de pantalla anuncia el cambio */}
      <p role="status" className="mt-2 text-sm text-neutral-400 empty:hidden">
        {estado && estado !== "apagado" ? t(`estado.${estado}`) : ""}
      </p>
      {fallo && <p role="alert" className="mt-2 text-sm text-red-400">{t("fallo")}</p>}
    </section>
  );
}
