"use client";

import { EstadoError } from "@/src/shared/components/EstadoError";

// Red de seguridad: cualquier error de render dentro de /app acaba aquí en vez de en pantalla en blanco.
export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-svh flex items-center justify-center bg-neutral-950 text-white">
      <EstadoError onRetry={reset} />
    </div>
  );
}
