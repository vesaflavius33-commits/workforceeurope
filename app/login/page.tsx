"use client";

import { LoginForm } from "../login-form";
import { useAccount } from "../account";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageShell } from "../ui";

export default function LoginPage() {
  const account = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (account) router.replace(account === "worker" ? "/muncitor" : "/aziende");
  }, [account, router]);

  return (
    <PageShell width="max-w-md" homeLink>
      <LoginForm />
    </PageShell>
  );
}
