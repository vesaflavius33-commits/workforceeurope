// Aceleași limite ca în supabase/atestate.sql.
export const CERTIFICATES_BUCKET = "certificates";
export const MAX_FILES = 5;
export const MAX_FILE_MB = 10;
export const FILE_EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};
