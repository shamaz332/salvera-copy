import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In — SALVÉRA",
  description: "Sign in to view your orders and account details.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/account");
  }

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-md">
        <Reveal>
          <AuthCard>
            <AuthHeading title="SIGN IN" subtitle="Access your orders, saved details, and admin tools if your account has access." />
            <LoginForm />
          </AuthCard>
        </Reveal>
      </div>
    </div>
  );
}
