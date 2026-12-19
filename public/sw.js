// Service worker de Futbol-in: solo pinta los avisos que manda la API y abre su pantalla al tocarlos.
// No guarda nada en caché ni intercepta peticiones.

self.addEventListener("push", (evento) => {
  let aviso = {};
  try {
    aviso = evento.data.json();
  } catch {
    // Un aviso sin cuerpo legible se enseña igual, con lo mínimo
  }
  evento.waitUntil(
    self.registration.showNotification(aviso.title || "Futbol-in", {
      body: aviso.body || "",
      icon: "/favicon/icon-512x512.png",
      badge: "/favicon/icon-512x512.png",
      // Los avisos de un mismo torneo se sustituyen entre sí, pero cada uno vuelve a sonar
      tag: aviso.tag,
      renotify: !!aviso.tag,
      data: { url: aviso.url || "/app/home" },
    })
  );
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const url = new URL(evento.notification.data?.url || "/app/home", self.location.origin).href;
  evento.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (ventanas) => {
      // Con la web ya abierta se reutiliza esa pestaña; si no deja llevarla, se abre otra
      for (const ventana of ventanas) {
        try {
          await ventana.navigate(url);
          return ventana.focus();
        } catch {
          // Esa pestaña no se puede dirigir: se prueba la siguiente
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
