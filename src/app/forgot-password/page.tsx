import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Reset Password — SALVÉRA",
  description: "Request a password reset code for your Salvéra account.",
};

export default async function ForgotPasswordPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/account");
  }

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-md">
        <Reveal>
          <AuthCard>
            <AuthHeading title="RESET PASSWORD" subtitle="Enter your email and we’ll send a secure one-time code." />
            <ForgotPasswordForm />
          </AuthCard>
        </Reveal>
      </div>
    </div>
  );
}
