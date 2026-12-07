import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/ucretsiz-cekilis", "/kvkk", "/gizlilik", "/giris", "/kayit"],
        disallow: [
          "/api/",
          "/yonetici",
          "/panel",
          "/etkinlikler",
          "/davetler",
          "/davet/",
          "/cekilis/",
          "/bildirimler",
          "/gecmis",
          "/profil",
          "/sirket-ayarlari",
          "/abonelik",
          "/sistem-yonetimi",
          "/offline",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
