import type { Metadata } from "next";
import { ContactContent } from "./contact-content";

export const metadata: Metadata = {
  title: "Contact | Fidelis WorkForce",
};

export default function Contact() {
  return <ContactContent />;
}
