import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="ro">
      <body>{children}</body>
    </html>
  );
}