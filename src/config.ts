export const API_URL =
  process.env.NODE_ENV === "development"
    ? // Se puede apuntar a otra API local (p. ej. la de demostración de torneos)
      process.env.NEXT_PUBLIC_API_URL_LOCAL ?? `http://localhost:4000`
    : process.env.NEXT_PUBLIC_API_URL;


