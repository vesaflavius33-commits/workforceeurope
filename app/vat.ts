// Țările din care se pot înscrie firme: întâi cele mai folosite, apoi restul UE, Elveția, Norvegia și Marea Britanie.
export const COUNTRIES = [
  "IT", "RO", "DE", "AT", "BE", "BG", "CH", "CY", "CZ", "DK", "EE", "ES", "FI", "FR", "GB", "GR",
  "HR", "HU", "IE", "LT", "LU", "LV", "MT", "NL", "NO", "PL", "PT", "SE", "SI", "SK",
];

export function countryName(code: string, language: string) {
  if (!COUNTRIES.includes(code)) return code;
  return new Intl.DisplayNames([language], { type: "region" }).of(code) ?? code;
}

// „IT 0123 4567 890” → „01234567890”: fără spații, semne și prefixul țării.
export function cleanVat(text: string, country: string) {
  const vat = text.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const prefix = country === "GR" ? "EL" : country;
  // În Elveția codul începe cu CHE, care face parte din el.
  return country !== "CH" && prefix && vat.startsWith(prefix) ? vat.slice(2) : vat;
}

// Pentru Italia și România se verifică și cifra de control, ca să prindem greșelile de scriere.
// Nu dovedește că firma există; doar că numărul este scris corect.
export function validVat(text: string, country: string) {
  const vat = cleanVat(text, country);
  const digits = [...vat].map(Number);
  if (country === "IT") {
    if (!/^\d{11}$/.test(vat) || /^0+$/.test(vat)) return false;
    const sum = digits.reduce((total, d, i) => {
      const n = i % 2 ? d * 2 : d;
      return total + (n > 9 ? n - 9 : n);
    }, 0);
    return sum % 10 === 0;
  }
  if (country === "RO") {
    if (!/^[1-9]\d{1,9}$/.test(vat)) return false;
    const check = digits.pop();
    const weights = [7, 5, 3, 2, 1, 7, 5, 3, 2].slice(-digits.length);
    const sum = digits.reduce((total, d, i) => total + d * weights[i], 0);
    return ((sum * 10) % 11) % 10 === check;
  }
  return /^(?=.*\d)[A-Z0-9]{5,14}$/.test(vat);
}
