import { notFound } from "next/navigation";
import { RouteLanguage } from "../i18n";
import { isLanguage, LANGUAGES } from "../languages";

// Paginile publice cu limba în adresă: /ro, /it/companii… Aceleași pagini ca fără limbă.
// Totul se pregătește dinainte; o adresă care nu există primește 404 adevărat, nu o pagină goală.
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return Object.keys(LANGUAGES).map((lang) => ({ lang }));
}

export default async function LanguageLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  return (
    <RouteLanguage language={lang}>
      <div lang={lang} className="contents">{children}</div>
    </RouteLanguage>
  );
}
