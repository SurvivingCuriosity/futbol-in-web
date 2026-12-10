import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://futbolin.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /app es la aplicación (requiere sesión): sin valor para buscadores
        disallow: ["/api/", "/app/", "/en/app/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
