# Inglés/español: qué falta

Estado a 10 dic 2026: la **web** está traducida y desplegada (español sin prefijo, inglés en `/en`,
detección automática y selector ES|EN). Mensajes en `messages/{es,en}/*.json`; guía rápida en
`src/i18n/` (routing, navigation, enums) y ejemplo en `src/shared/components/NavLayout/TopNav.tsx`.

## Pendiente en la web
- [ ] Botón "Iniciar sesión con Google" sale en español en `/en/app/login` (se le pasa `locale`, revisar la carga del script).
- [ ] Unificar ortografía inglesa (ahora mezcla británica y americana según sección).
- [ ] Política de privacidad: §10 dice que no hay cookies; añadir la cookie `NEXT_LOCALE` (recuerda el idioma, 1 año).
- [ ] Decidir si alemán, francés, etc. caen en inglés (hoy caen en español). Sería en `src/proxy.ts`.
- [ ] Revisar las pantallas de `/app` en inglés con sesión y en ancho de móvil (selector en Perfil).
- [ ] `/app/confirmar-email` pasó a renderizarse en cada visita (antes estática); menor.
- [ ] Tres textos de `futbol-in-ui` sin traducción posible desde fuera: "Cargando...", "Mostrar/Ocultar contraseña".
- [ ] Ciudades con foto propia comparten la misma imagen OG en ambos idiomas.

## Pendiente fuera de la web
- [ ] **Localizar el código fuente de `futbol-in-core` y `futbol-in-ui`** (están en npm, no en este equipo).
      Core contiene ~49 mensajes de validación zod en español y los enums con palabras españolas como valor
      (se guardan así en la base de datos: traducir solo al mostrar, ver `src/i18n/enums.ts`).
- [ ] **API** (`futbol-in-api`): ~70 mensajes de error que los clientes muestran tal cual. Falta: leer el idioma
      de la petición (`Accept-Language`), enviarlo desde web y nativa, y traducir errores, correo de verificación
      (`src/infra/mailservice.ts`) y notificaciones push (`src/modules/Notificaciones/partida.texts.ts`, requiere
      guardar idioma en `Dispositivo` o `User`). Solo ~40 errores tienen código estable. Detalles vistos:
      "Error de validación zod" llega al usuario, "Validation failed" en inglés, futbolín duplicado devuelve estado 319.
- [ ] **App nativa** (`futbol-in-native`): ~460 frases en ~135 ficheros, sin librería de idiomas. El selector iría en
      Ajustes > General (junto a Tema). No tiene actualizaciones remotas (`expo-updates`): cada cambio de texto
      exige versión nueva en las tiendas. Traducir también los textos de permisos de `app.json`.

## Otros pendientes anteriores
- [ ] Responder a la federación / burofax.
- [ ] Foto de Google en la página del bar (opción 1 mapa incrustado, opción 2 cabecera con foto).
- [ ] Aligerar páginas de provincia grandes (A Coruña ~735 KB).
- [ ] Reservar el hueco de las medallas en perfil y ranking.
