"use client";

import { AuthProvider, useAuth } from "@/src/features/auth/context/AuthContext";
import { TorneoRuta } from "@/src/features/torneos/components/TorneoRuta";
import { queryClient } from "@/src/shared/client/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";

function Torneo() {
  const { id } = useParams<{ id: string }>();
  const parametros = useSearchParams();
  const { token, loading } = useAuth();
  // Sin esperar a la sesión, quien sí tiene cuenta vería el torneo como un visitante más
  if (loading) return null;
  return (
    <TorneoRuta id={id} token={token} enlace={parametros.get("t") ?? undefined} plaza={parametros.get("plaza") ?? undefined} codigo={parametros.get("i") ?? undefined} />
  );
}

// Seguimiento sin cuenta: a esta página llegan el enlace y el QR del torneo.
export default function Page() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* La vista del torneo pregunta quién mira (para apuntarse, reclamar plaza...): fuera de /app la sesión hay que ponerla aquí */}
      <AuthProvider>
        {/* La barra de navegación pública es fija: el contenido empieza por debajo */}
        <div className="torneos min-h-svh bg-neutral-950 pt-20 text-neutral-50">
          <Torneo />
        </div>
      </AuthProvider>
    </QueryClientProvider>
  );
}
