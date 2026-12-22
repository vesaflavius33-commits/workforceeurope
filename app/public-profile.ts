export type PublicProfileKind = "angajat" | "firma";

export function publicProfileHref(kind: PublicProfileKind, id: string) {
  return `/profil/${kind}/${encodeURIComponent(id)}`;
}

export function isUuid(value: string) {
  return /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(value);
}
