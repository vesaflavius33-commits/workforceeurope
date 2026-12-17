import type { AuthError } from "@supabase/supabase-js";
import type { Message } from "./i18n/ro";

// Mesajul tradus pentru o eroare de autentificare.
export function authMessage(error: AuthError): Message {
  switch (error.code) {
    case "invalid_credentials":
      return "wrongLogin";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "accountExists";
    case "weak_password":
    case "same_password":
      return "weakPassword";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "tooManyAttempts";
    default:
      console.error("Auth error:", error.code, error.message);
      return "authFailed";
  }
}
