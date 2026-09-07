import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Verify Email — SALVÉRA",
  description: "Confirm your email address to finish setting up your Salvéra account.",
};

export default async function VerifyEmailPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.emailVerifiedAt) redirect(user.role === "admin" ? "/admin" : "/account");

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-md">
        <Reveal>
          <AuthCard>
            <AuthHeading
              title="VERIFY YOUR EMAIL"
              subtitle={
                <>
                  We sent a code to <span className="text-foreground">{user.email}</span>. Enter it below to confirm your account.
                </>
              }
            />
            <VerifyEmailForm />
          </AuthCard>
        </Reveal>
      </div>
    </div>
  );
}
