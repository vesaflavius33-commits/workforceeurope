export function normalizeCompanyWebsite(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !hostname.includes(".") ||
      hostname.includes("..") ||
      hostname.endsWith(".local") ||
      hostname.endsWith(".internal") ||
      hostname.endsWith(".localhost") ||
      hostname.includes(":") ||
      /^\d+(?:\.\d+){3}$/.test(hostname) ||
      !/^[a-z0-9.-]+$/.test(hostname)
    ) {
      return null;
    }
    url.hostname = hostname;
    return url.origin;
  } catch {
    return null;
  }
}

export function companyLogoUrl(website?: string | null): string | null {
  if (!website) return null;
  const normalized = normalizeCompanyWebsite(website);
  if (!normalized) return null;

  const domain = new URL(normalized).hostname;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=96`;
}
