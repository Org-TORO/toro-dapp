import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import FooterWrapper from "@/components/FooterWrapper";
import { I18nProvider } from "@/src/lib/i18n";
import { RouteTransition } from "./RouteTransition";

export const metadata: Metadata = {
  metadataBase: new URL("https://toro-dapp.vercel.app"),
  title: "TORO: Traceable Ocean Resource Origin",
  description:
    "Every tuna can remembers the ocean. TORO traces each can from catch to shelf, immutably signed on Solana. Scan a can and see its verified journey.",
  openGraph: {
    title: "TORO: Traceable Ocean Resource Origin",
    description:
      "Every tuna can remembers the ocean. Scan a TORO can and see its journey from catch to shelf, verified on Solana.",
    url: "/",
    siteName: "TORO",
    images: [
      {
        url: "/og-card.png",
        width: 1200,
        height: 630,
        alt: "TORO — Every tuna can remembers the ocean",
      },
    ],
    locale: "en_US",
    alternateLocale: "vi_VN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TORO: Traceable Ocean Resource Origin",
    description:
      "Every tuna can remembers the ocean. Scan a TORO can and see its verified journey on Solana.",
    images: ["/og-card.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Philosopher:wght@700&family=Be+Vietnam+Pro:wght@400;500;600;700&family=Patrick+Hand&family=JetBrains+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="flex flex-col min-h-screen">
        <I18nProvider>
          <RouteTransition header={<Navbar />} footer={<FooterWrapper />}>
            {children}
          </RouteTransition>
        </I18nProvider>
      </body>
    </html>
  );
}
