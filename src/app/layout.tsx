import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/700.css";
import { PwaRegister } from "@/components/layout/PwaRegister";
import { MobileInstallBanner } from "@/components/layout/MobileInstallBanner";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { getServerLocale } from "@/lib/i18n/server";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Surprillo — Corporate Secret Gift Exchange & Team Happiness",
    template: "%s | Surprillo",
  },
  description:
    "The modern, secure corporate secret gift exchange platform for global teams. Launch Secret Santa and year-round gifting events with cryptographic privacy and Mystery Envelope 2.0.",
  keywords: [
    "corporate secret santa",
    "office gift exchange",
    "secret gift draw",
    "employee appreciation platform",
    "team gifting software",
    "Surprillo",
    "gizli hediye çekilişi",
    "Wichteln Firma",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Surprillo",
    title: "Surprillo — Happiness is shared at the office!",
    description:
      "Cryptographically private corporate gift exchange, smart matching, and Mystery Envelope 2.0 for modern teams.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Surprillo — Corporate Secret Gift Exchange",
    description:
      "Run secure, unforgettable corporate gift exchanges and year-round team surprises in minutes.",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Surprillo",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icons/icon-192.png",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#7B1738",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html lang={locale} className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <I18nProvider initialLocale={locale}>
          <PwaRegister />
          <MobileInstallBanner />
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: {
                fontFamily: "var(--font-sans)",
                borderRadius: "14px",
                border: "1px solid #EDE5DC",
              },
            }}
          />
        </I18nProvider>
      </body>
    </html>
  );
}
