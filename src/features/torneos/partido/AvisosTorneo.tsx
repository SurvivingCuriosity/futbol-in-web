"use client";

import { useAuth } from "@/src/features/auth/context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { pedir } from "../hooks/useTorneo";
import { AvisoDTO } from "../types";
import { TarjetasPaso } from "./TarjetasPaso";

/**
 * Alerta para la pantalla de inicio: lo que me toca hacer en los torneos que
 * estoy jugando. Se consulta sola cada poco, porque es lo que hace de
 * notificación en la web.
 */
export function AvisosTorneo() {
  const t = useTranslations("torneos.avisos");
  const { token } = useAuth();
  const { data: avisos } = useQuery({
    queryKey: ["torneos-avisos"],
    queryFn: () => pedir<AvisoDTO[]>("/torneos/avisos", { token }),
    enabled: !!token,
    refetchInterval: 10_000,
  });
  if (!avisos?.length) return null;

  return (
    <section aria-labelledby="torneos-avisos" className="mb-4 md:mb-8">
      <h2 id="torneos-avisos" className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-400">{t("titulo")}</h2>
      <TarjetasPaso avisos={avisos} conTorneo />
    </section>
  );
}
