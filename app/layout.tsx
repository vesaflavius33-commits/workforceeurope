import type { Metadata } from "next";
import { Cinzel, Outfit } from "next/font/google";
import "./globals.css";

// latin-ext conține literele românești (ă, ș, ț).
const font = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-site" });
// Scrisul elegant din sigla „Fidelis”.
const brandFont = Cinzel({ subsets: ["latin"], weight: "700", variable: "--font-brand" });

export const metadata: Metadata = {
  title: "Fidelis Workforce",
  description: "Găsește personal și locuri de muncă în toată Europa.",
  applicationName: "Fidelis Workforce",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Fidelis Workforce",
  },
};

export const viewport = {
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={`${font.variable} ${brandFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}
