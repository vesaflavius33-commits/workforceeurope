import type { Metadata } from "next";
import { Invitation } from "./invitation";

export const metadata: Metadata = {
  title: "Echipa | Fidelis WorkForce",
  robots: { index: false, follow: false },
};

export default function InvitationPage() {
  return <Invitation />;
}
