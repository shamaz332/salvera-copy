import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { SignupForm } from "@/components/auth/SignupForm";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create Account — SALVÉRA",
  description: "Create your Salvéra account to track orders and access your profile.",
};

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/account");
  }

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-md">
        <Reveal>
          <AuthCard>
            <AuthHeading title="CREATE ACCOUNT" subtitle="Create an account to see your orders and faster checkout details." />
            <SignupForm />
          </AuthCard>
        </Reveal>
      </div>
    </div>
  );
}
