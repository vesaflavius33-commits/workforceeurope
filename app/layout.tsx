import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

// latin-ext conține literele românești (ă, ș, ț).
const font = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-site" });

export const metadata: Metadata = {
  title: "WorkForceEurope",
  description: "Găsește muncitori și locuri de muncă în toată Europa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro" className={font.variable}>
      <body>{children}</body>
    </html>
  );
}