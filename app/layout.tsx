import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { AppIntro } from "./app-intro";
import "./globals.css";
import "./mobile-design.css";
import { SITE } from "./seo";
import { startupImages } from "./startup-images";

// latin-ext conține literele românești (ă, ș, ț).
const font = Outfit({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-site" });

export const metadata: Metadata = {
  title: "Fidelis WorkForce",
  description: "Găsește personal și locuri de muncă în toată Europa.",
  metadataBase: new URL(SITE),
  applicationName: "Fidelis WorkForce",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Fidelis WorkForce",
    startupImage: startupImages,
  },
  // Next trimite doar varianta nouă a semnului; iPhone-ul o cere și pe aceasta pentru imaginea de pornire.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport = {
  themeColor: "#0d3b3e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={font.variable} suppressHydrationWarning>
      <body>
        <AppIntro />
        {children}
      </body>
    </html>
  );
}
