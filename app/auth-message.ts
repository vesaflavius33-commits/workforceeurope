import type { AuthError } from "@supabase/supabase-js";
import type { Message } from "./i18n/ro";

// Mesajul tradus pentru o eroare de autentificare.
export function authMessage(error: AuthError): Message {
  // Cererea nu a ajuns la Supabase: fără internet sau blocată de o extensie din browser.
  if (error.name === "AuthRetryableFetchError" || error.status === 0) {
    return "connectionFailed";
  }
  switch (error.code) {
    case "email_address_invalid":
    case "validation_failed":
      return "emailInvalid";
    case "invalid_credentials":
      return "wrongLogin";
    case "user_banned":
      return "accountBlocked";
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
