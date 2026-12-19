"use client";

import { LoginForm } from "../login-form";
import { useAccountInfo } from "../account";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageShell } from "../ui";

export default function LoginPage() {
  const { account, admin } = useAccountInfo();
  const router = useRouter();

  useEffect(() => {
    if (account) router.replace(admin ? "/admin" : account === "worker" ? "/muncitor" : "/aziende");
  }, [account, admin, router]);

  return (
    <PageShell width="max-w-md" homeLink>
      <LoginForm />
    </PageShell>
  );
}
