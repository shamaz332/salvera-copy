import type { Metadata, Viewport } from "next";
import { Marcellus, Jost } from "next/font/google";
import { MotionConfig } from "motion/react";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieConsent } from "@/components/CookieConsent";
import { CartDrawer } from "@/components/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { CookieConsentProvider } from "@/context/CookieConsentContext";
import { PageTransition } from "@/components/PageTransition";
import { SITE_URL } from "@/lib/seo";

const display = Marcellus({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const body = Jost({
  variable: "--font-body",
  weight: ["300", "400", "500"],
  subsets: ["latin"],
});

const TITLE = "SALVÉRA — Elegance in Every Stitch";
const DESCRIPTION =
  "Salvéra Design London — signature embroidered fashion, personal styling, and a luxury experience in every detail.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "SALVÉRA",
    images: ["/images/hero/salvera-hero-desktop.png"],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/hero/salvera-hero-desktop.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <MotionConfig reducedMotion="user">
          <CookieConsentProvider>
            <CartProvider>
              <Header />
              <main className="flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
              <Footer />
              <CartDrawer />
              <CookieConsent />
            </CartProvider>
          </CookieConsentProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
