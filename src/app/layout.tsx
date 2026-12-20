import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { I18nProvider } from "@/shared/i18n/provider";
import { isValidLocale, LOCALE_COOKIE_NAME } from "@/shared/i18n";
import { SiteHeader } from "@/shared/components/site-header";
import { SectionSubNav } from "@/shared/components/section-sub-nav";
import { MobileBottomNav } from "@/shared/components/mobile-bottom-nav";
import { SiteFooter } from "@/shared/components/site-footer";

export const metadata: Metadata = {
  title: "PropertyQ — Verified Residential Property Sales in Surat",
  description:
    "Hyperlocal, broker-led residential property SALE marketplace for Surat, Gujarat. Checklist-verified listings, private contact protection, and full-service closing support.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const initialLocale = isValidLocale(savedLocale) ? savedLocale : "en";

  return (
    <html lang={initialLocale}>
      <body className="min-h-screen flex flex-col bg-canvas text-ink pb-16 md:pb-0">
        <I18nProvider initialLocale={initialLocale}>
          <SiteHeader />
          <SectionSubNav />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <MobileBottomNav />
        </I18nProvider>
      </body>
    </html>
  );
}
