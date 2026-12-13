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
