const trazo = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Cuadro eliminatorio: cuatro parejas, dos semifinales, una final */
export const IconoCuadro = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 56 40" aria-hidden="true" className={className} {...trazo}>
    <path d="M4 5h12v10H4M4 25h12v10H4" />
    <path d="M16 10h14v20H16" />
    <path d="M30 20h14" />
    <circle cx="48" cy="20" r="3.5" fill="currentColor" stroke="none" />
  </svg>
);

/** Fase de grupos: dos tablas con sus filas */
export const IconoGrupos = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 56 40" aria-hidden="true" className={className} {...trazo}>
    <rect x="4" y="5" width="21" height="30" rx="3" />
    <path d="M9 13h11M9 20h11M9 27h11" />
    <rect x="31" y="5" width="21" height="30" rx="3" />
    <path d="M36 13h11M36 20h11M36 27h11" />
  </svg>
);

/** Doble eliminación: dos cuadros enfrentados, uno espejo del otro, que acaban en la misma final */
export const IconoCuadroDoble = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 76 40" aria-hidden="true" className={className} {...trazo}>
    <path d="M4 5h10v10H4M4 25h10v10H4" />
    <path d="M14 10h10v20H14" />
    <path d="M24 20h8" />
    <path d="M72 5H62v10h10M72 25H62v10h10" />
    <path d="M62 10H52v20h10" />
    <path d="M52 20h-8" />
    <circle cx="38" cy="20" r="3.5" fill="currentColor" stroke="none" />
  </svg>
);
