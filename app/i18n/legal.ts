import type { Language } from "../languages";
import { de } from "./legal-de";
import { en } from "./legal-en";
import { it } from "./legal-it";
import { ro } from "./legal-ro";

// Termenii și politica de confidențialitate, în cele patru limbi. Versiunea în română este cea valabilă.
// {email}, {privacy}, {termini}, {contact}, {basic} și {premium} sunt înlocuite la afișare.
// Punctele se numerotează singure. Datele firmei sunt în app/company.ts.
// **text** se afișează îngroșat; o listă ține de punctul dinaintea ei.
type Section = { heading: string; text: (string | string[])[] };
type Document = { title: string; intro: string; sections: Section[] };
export type LegalTexts = {
  updated: string;
  contents: string;
  pending: string;
  company: { name: string; address: string; register: string; taxCode: string; phone: string; email: string };
  privacy: Document;
  termini: Document;
};

export const LEGAL: Record<Language, LegalTexts> = { ro, it, en, de };
