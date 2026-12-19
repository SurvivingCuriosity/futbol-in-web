import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // Solo en desarrollo: para abrir la web desde otro dispositivo de la red (el móvil), `DEV_ORIGINS=192.168.1.20 pnpm dev`
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(","),
  images: {
    remotePatterns: [
      // Avatares de Google (p. ej. OAuth)
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**", // cualquier ruta
      },
      {
        protocol: "https",
        hostname: "futbolin.app",
        pathname: "/**", // cualquier ruta
      },
      // Imágenes firmadas en tu bucket
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
        pathname: "/futbolin/**", // carpeta del bucket
        // ⬆️  Al no declarar `search`, Next acepta cualquier query‑string
      },
      {
        protocol: "https",
        hostname: "maps.googleapis.com",
        pathname: "/**", // carpeta del bucket
        // ⬆️  Al no declarar `search`, Next acepta cualquier query‑string
      },
    ],
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
