/** Lado máximo, en píxeles, de la foto que se sube: de sobra para un avatar y ligera de subir */
export const LADO_MAX = 512;

/** Una zona en tantos por ciento de la imagen, como la da el recortador */
export type Zona = { x: number; y: number; width: number; height: number };

/**
 * La zona elegida, en píxeles de la imagen original y cuadrada. Se calcula sobre el tamaño real
 * de la foto y no sobre el que tiene en pantalla: así la calidad no depende del dispositivo.
 */
export const zonaOriginal = (zona: Zona, ancho: number, alto: number) => {
  const lado = Math.max(1, Math.min(Math.round((zona.width / 100) * ancho), Math.round((zona.height / 100) * alto), ancho, alto));
  const x = Math.min(Math.max(0, Math.round((zona.x / 100) * ancho)), ancho - lado);
  const y = Math.min(Math.max(0, Math.round((zona.y / 100) * alto)), alto - lado);
  return { x, y, lado, salida: Math.min(lado, LADO_MAX) };
};

/** Recorta la imagen ya cargada y la devuelve como fichero JPEG cuadrado */
export const recortar = (imagen: HTMLImageElement, zona: Zona, nombre = "foto.jpg") =>
  new Promise<File>((resolver, rechazar) => {
    const { x, y, lado, salida } = zonaOriginal(zona, imagen.naturalWidth, imagen.naturalHeight);
    const lienzo = document.createElement("canvas");
    lienzo.width = lienzo.height = salida;
    const ctx = lienzo.getContext("2d");
    if (!ctx) return rechazar(new Error("canvas"));
    // JPEG no tiene transparencia: lo transparente de un PNG saldría negro puro
    ctx.fillStyle = "#171717";
    ctx.fillRect(0, 0, salida, salida);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(imagen, x, y, lado, lado, 0, 0, salida, salida);
    lienzo.toBlob((blob) => (blob ? resolver(new File([blob], nombre, { type: "image/jpeg" })) : rechazar(new Error("canvas"))), "image/jpeg", 0.9);
  });
