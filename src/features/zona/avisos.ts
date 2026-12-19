import { Me } from "./hooks";

export const SILENCIO_MS = 7 * 24 * 60 * 60 * 1000;

/** Datos del perfil que se recuerdan, por orden de importancia. Para recordar otro, se añade aquí y en los textos (zona.aviso). */
export const AVISOS = [
  { clave: "zona", falta: (me: Me) => !me.zona, href: "/app/perfil/zona" },
  { clave: "foto", falta: (me: Me) => !me.imagen, href: "/app/perfil/editar" },
  { clave: "posicion", falta: (me: Me) => !me.user.posicion, href: "/app/perfil/editar" },
] as const;

/** Cuándo se cerró cada aviso por última vez, por clave */
export type Cerrados = Partial<Record<(typeof AVISOS)[number]["clave"], number>>;

/**
 * El aviso que toca enseñar: el primer dato que falta, uno cada vez. Cerrar uno
 * lo calla una semana y deja paso al siguiente que falte.
 */
export const avisoPendiente = (me: Me, cerrados: Cerrados, ahora: number) =>
  AVISOS.find((a) => a.falta(me) && ahora - (cerrados[a.clave] ?? 0) >= SILENCIO_MS);
