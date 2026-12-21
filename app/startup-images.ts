// Pornirea pe iPhone și iPad: doar fundal verde petrol, ca să apară direct logoul din app/app-intro.tsx
// (fără imagine, telefonul ar arăta un ecran alb). Câte un fișier pentru fiecare mărime de ecran
// (lățime, înălțime, densitate). Fișierele sunt în public/aplicatie.
const SCREENS = [
  [320, 568, 2],
  [360, 780, 3],
  [375, 667, 2],
  [375, 812, 3],
  [390, 844, 3],
  [393, 852, 3],
  [402, 874, 3],
  [414, 736, 3],
  [414, 896, 2],
  [414, 896, 3],
  [420, 912, 3],
  [428, 926, 3],
  [430, 932, 3],
  [440, 956, 3],
  [744, 1133, 2],
  [768, 1024, 2],
  [810, 1080, 2],
  [820, 1180, 2],
  [834, 1112, 2],
  [834, 1194, 2],
  [834, 1210, 2],
  [1024, 1366, 2],
  [1032, 1376, 2],
] as const;

export const startupImages = SCREENS.map(([width, height, ratio]) => ({
  url: `/aplicatie/pornire-${width * ratio}x${height * ratio}.png`,
  media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
}));
