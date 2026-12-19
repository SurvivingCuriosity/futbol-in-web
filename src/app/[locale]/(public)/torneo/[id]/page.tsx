"use client";

import { TorneoRuta } from "@/src/features/torneos/components/TorneoRuta";
import { queryClient } from "@/src/shared/client/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";

// Seguimiento sin cuenta: a esta página llegan el enlace y el QR del torneo.
export default function Page() {
  const { id } = useParams<{ id: string }>();
  const parametros = useSearchParams();
  const enlace = parametros.get("t") ?? undefined;
  return (
    <QueryClientProvider client={queryClient}>
      {/* La barra de navegación pública es fija: el contenido empieza por debajo */}
      <div className="torneos min-h-svh bg-neutral-950 pt-20 text-neutral-50">
        <TorneoRuta id={id} enlace={enlace} plaza={parametros.get("plaza") ?? undefined} codigo={parametros.get("i") ?? undefined} />
      </div>
    </QueryClientProvider>
  );
}
