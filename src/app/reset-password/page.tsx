import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Choose New Password — SALVÉRA",
  description: "Set a new password for your Salvéra account with a verification code.",
};

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/account");
  }

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-md">
        <Reveal>
          <AuthCard>
            <AuthHeading title="CHOOSE NEW PASSWORD" subtitle="Enter the code we emailed to you, then set a new password." />
            <ResetPasswordForm />
          </AuthCard>
        </Reveal>
      </div>
    </div>
  );
}
