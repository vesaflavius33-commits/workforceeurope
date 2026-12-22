const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
];

const recommended = [
  "SUPABASE_SERVICE_ROLE_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "SMTP_PASSWORD",
];

const missingRequired = required.filter((name) => !process.env[name]?.trim());
const missingRecommended = recommended.filter((name) => !process.env[name]?.trim());

if (missingRequired.length > 0) {
  console.error(`Missing required environment variables: ${missingRequired.join(", ")}`);
  process.exit(1);
}

if (missingRecommended.length > 0) {
  console.warn(`Missing optional integrations: ${missingRecommended.join(", ")}`);
}
