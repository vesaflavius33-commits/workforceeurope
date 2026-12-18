import type { Metadata } from "next";
import { Gelasio, Outfit } from "next/font/google";
import "./globals.css";

// latin-ext conține literele românești (ă, ș, ț).
const font = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-site" });
// Scrisul elegant din sigla „Fidelis”.
const brandFont = Gelasio({ subsets: ["latin"], weight: "700", variable: "--font-brand" });

export const metadata: Metadata = {
  title: "Fidelis Workforce",
  description: "Găsește personal și locuri de muncă în toată Europa.",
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