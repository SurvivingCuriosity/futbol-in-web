import { pedir } from "@/src/features/torneos/hooks/useTorneo";

/**
 * Cómo están los avisos en este navegador:
 * - no-soportado: el navegador no sabe recibir avisos
 * - instalar: iPhone o iPad con la web sin añadir a la pantalla de inicio (Apple solo los permite así)
 * - bloqueado: la persona los denegó; solo puede cambiarlo en los ajustes del navegador
 * - apagado / activo
 */
export type EstadoPush = "no-soportado" | "instalar" | "bloqueado" | "apagado" | "activo";

const soportado = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** iPadOS se presenta como Mac: se distingue por la pantalla táctil */
const esIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
const instalada = () => window.matchMedia("(display-mode: standalone)").matches;

const registro = async () => {
  await navigator.serviceWorker.register("/sw.js");
  return navigator.serviceWorker.ready;
};

/** La clave pública llega en base64url; el navegador la quiere en bytes */
export const bytesDeClave = (clave: string) => {
  const base64 = (clave + "=".repeat((4 - (clave.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
};

const mismaClave = (suscripcion: PushSubscription, clave: Uint8Array) => {
  const actual = suscripcion.options.applicationServerKey;
  if (!actual) return false;
  const a = new Uint8Array(actual);
  return a.length === clave.length && a.every((byte, i) => byte === clave[i]);
};

export const estadoPush = async (): Promise<EstadoPush> => {
  if (esIos() && !instalada()) return "instalar";
  if (!soportado()) return "no-soportado";
  if (Notification.permission === "denied") return "bloqueado";
  if (Notification.permission !== "granted") return "apagado";
  return (await (await registro()).pushManager.getSubscription()) ? "activo" : "apagado";
};

const clavePublica = async () => (await pedir<{ clave: string | null }>("/dispositivos/web/clave")).clave;

const guardar = (token: string, suscripcion: PushSubscription) =>
  pedir("/dispositivos/web", { token, method: "PUT", body: suscripcion.toJSON() });

/**
 * Pide permiso, suscribe este navegador y lo apunta a la cuenta.
 * @throws si la API no tiene los avisos de la web encendidos o no se puede suscribir
 */
export const activarPush = async (token: string): Promise<EstadoPush> => {
  if ((await Notification.requestPermission()) !== "granted") return estadoPush();
  const clave = await clavePublica();
  if (!clave) throw new Error("sin-servicio");
  const sw = await registro();
  const suscripcion = await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytesDeClave(clave) });
  await guardar(token, suscripcion);
  return "activo";
};

/** Deja de avisar en este navegador */
export const desactivarPush = async (token: string): Promise<EstadoPush> => {
  const suscripcion = await (await registro()).pushManager.getSubscription();
  if (suscripcion) {
    await pedir("/dispositivos/web", { token, method: "DELETE", body: { endpoint: suscripcion.endpoint } });
    await suscripcion.unsubscribe();
  }
  return "apagado";
};

/**
 * Al abrir la web con los avisos ya activados: apunta el navegador a la cuenta que ha entrado
 * (puede ser otra que la última vez) y rehace la suscripción si la clave de la API ha cambiado.
 * No pregunta nada ni lanza: es mantenimiento.
 */
export const sincronizarPush = async (token: string) => {
  try {
    if (!soportado() || Notification.permission !== "granted") return;
    const sw = await registro();
    let suscripcion = await sw.pushManager.getSubscription();
    if (!suscripcion) return;
    const clave = await clavePublica();
    if (!clave) return;
    if (!mismaClave(suscripcion, bytesDeClave(clave))) {
      await suscripcion.unsubscribe();
      suscripcion = await sw.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytesDeClave(clave) });
    }
    await guardar(token, suscripcion);
  } catch (err) {
    console.error("No se han podido sincronizar las notificaciones:", err);
  }
};

/**
 * Al cerrar sesión: la cuenta deja de recibir avisos aquí. El navegador sigue suscrito, así que
 * quien entre después los recibe sin tener que volver a activarlos.
 */
export const soltarPush = async (token: string) => {
  try {
    if (!soportado() || Notification.permission !== "granted") return;
    const suscripcion = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
    if (suscripcion) await pedir("/dispositivos/web", { token, method: "DELETE", body: { endpoint: suscripcion.endpoint } });
  } catch (err) {
    console.error("No se han podido soltar las notificaciones:", err);
  }
};
