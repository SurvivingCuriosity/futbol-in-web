// El corte es "> 1", así que estas unidades siempre salen en plural.
const UNIDADES: [number, string, string, string][] = [
  [31536000, "años", "years", "a"],
  [2592000, "meses", "months", "mes"],
  [86400, "días", "days", "d"],
  [3600, "horas", "hours", "h"],
  [60, "minutos", "minutes", "min"],
];

// En español devuelve lo mismo de siempre ("3 días"); con locale "en", "3 days".
// corto: la unidad abreviada ("5 min", "3 d"), igual en los dos idiomas, para sitios estrechos.
export const timeAgo = (date: Date, locale: string = "es", corto = false) => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  const en = locale === "en";

  for (const [tamano, es, ingles, abreviada] of UNIDADES) {
    const interval = Math.floor(seconds / tamano);
    if (interval > 1) return `${interval} ${corto ? abreviada : en ? ingles : es}`;
  }

  if (corto) return `${seconds} s`;

  if (en) return `${seconds} ${seconds === 1 ? "second" : "seconds"}`;
  return `${seconds} segundos`;
};
