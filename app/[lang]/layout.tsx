import { notFound } from "next/navigation";
import { RouteLanguage } from "../i18n";
import { isLanguage, LANGUAGES } from "../languages";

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
