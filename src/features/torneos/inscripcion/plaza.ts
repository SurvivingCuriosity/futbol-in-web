/** El código de una plaza tal como lo guarda la API: 8 letras o cifras, sin guiones ni espacios */
export const limpiarCodigo = (texto: string) => texto.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** En dos grupos de cuatro, que se dicta y se copia mejor */
export const codigoLegible = (codigo: string) => codigo.replace(/^(.{4})(.+)$/, "$1-$2");
