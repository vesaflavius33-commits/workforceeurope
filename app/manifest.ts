import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fidelis WorkForce",
    short_name: "Fidelis WorkForce",
    description: "Găsește personal și locuri de muncă în toată Europa și vorbește direct prin chat.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#030a14",
    theme_color: "#0d3b3e",
    // Logoul întreg (Pământul cu numele): Android îl arată la pornirea aplicației.
    icons: [
      {
        src: "/aplicatie/glob-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/aplicatie/glob-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/aplicatie/glob-plin-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
