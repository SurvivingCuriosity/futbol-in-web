import { cn } from "@/src/shared/utils/cn";

/** naranja = aún no se juega · verde = se está jugando · rojo = ya no hay nada que jugar */
export type ColorLed = "naranja" | "verde" | "rojo";

const COLOR: Record<ColorLed, { texto: string; punto: string }> = {
  naranja: { texto: "text-orange-400", punto: "bg-orange-400 shadow-[0_0_6px_1px_var(--color-orange-400)]" },
  verde: { texto: "text-green-400", punto: "bg-green-400 shadow-[0_0_6px_1px_var(--color-green-400)]" },
  rojo: { texto: "text-red-400", punto: "bg-red-400 shadow-[0_0_6px_1px_var(--color-red-400)]" },
};

/** De qué color luce cada estado de un torneo */
export const colorDeEstado = (estado: string): ColorLed =>
  estado === "en_curso" ? "verde" : ["inscripcion", "inscripcionCerrada", "pausado"].includes(estado) ? "naranja" : "rojo";

/** El estado como un piloto encendido: una pastilla oscura con un punto que brilla y el texto de su color */
export function EstadoLed({ color, children, className }: { color: ColorLed; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-900 py-0.5 pl-2 pr-2.5 text-xs font-semibold", COLOR[color].texto, className)}>
      <span aria-hidden="true" className={cn("size-2 rounded-full", COLOR[color].punto)} />
      {children}
    </span>
  );
}
