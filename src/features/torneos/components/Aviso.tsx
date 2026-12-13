import { Info } from "lucide-react";

/** Nota informativa pequeña, en el color de acento de donde esté */
export function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-2 text-xs text-accent" aria-live="polite">
      <Info aria-hidden="true" className="size-3.5 shrink-0" />
      {children}
    </p>
  );
}
