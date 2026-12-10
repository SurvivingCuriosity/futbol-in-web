"use client";

// Error legible con reintento, en lugar de volcar el objeto Error en pantalla.
export function EstadoError({
  mensaje = "No hemos podido cargar esta pantalla.",
  onRetry,
}: {
  mensaje?: string;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="flex flex-col items-center p-10 text-center gap-1">
      <p className="text-neutral-300 font-medium">Algo ha ido mal</p>
      <p className="text-sm text-neutral-500">{mensaje}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 px-4 py-2 text-sm bg-neutral-800 text-neutral-200 font-medium rounded-lg hover:bg-neutral-700 transition-colors"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}
