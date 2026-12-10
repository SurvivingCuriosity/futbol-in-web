// El corte es "> 1", así que estas unidades siempre salen en plural.
const UNIDADES: [number, string, string][] = [
  [31536000, "años", "years"],
  [2592000, "meses", "months"],
  [86400, "días", "days"],
  [3600, "horas", "hours"],
  [60, "minutos", "minutes"],
];

// En español devuelve lo mismo de siempre ("3 días"); con locale "en", "3 days".
export const timeAgo = (date: Date, locale: string = "es") => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  const en = locale === "en";

  for (const [tamano, es, ingles] of UNIDADES) {
    const interval = Math.floor(seconds / tamano);
    if (interval > 1) return `${interval} ${en ? ingles : es}`;
  }

  if (en) return `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
  return `${seconds} segundos`;
};
