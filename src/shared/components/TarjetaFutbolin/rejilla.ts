/**
 * Una tanda de tarjetas de futbolín que se adapta al hueco que tiene (no a la ventana: el menú
 * lateral se pliega). Estrecho: carrusel que llega a los bordes. Con sitio: rejilla de 2 o 3.
 * Necesita un antepasado con `@container` y 1rem de margen lateral en estrecho.
 */
export const REJILLA =
  "-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] @xl:mx-0 @xl:grid @xl:grid-cols-2 @xl:overflow-visible @xl:px-0 @xl:pb-0 @4xl:grid-cols-3";
export const CELDA = "w-[85%] shrink-0 snap-start @xl:w-auto";
