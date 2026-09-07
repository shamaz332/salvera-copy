import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { AccountSettingsForm } from "@/components/auth/AccountSettingsForm";
import { AuthCard, AuthHeading } from "@/components/auth/AuthCard";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Account Settings — SALVÉRA",
  description: "Update your name and password.",
};

export default async function AccountSettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-xl">
        <Reveal>
          <AuthHeading
            title="ACCOUNT SETTINGS"
            subtitle={
              <>
                Update your profile details and password.
                <br />
                <Link href="/account" className="mt-2 inline-block text-xs tracking-wide-xl uppercase text-gold underline underline-offset-4">
                  Back to your account
                </Link>
              </>
            }
          />

          <div className="mt-8">
            <AuthCard>
              <AccountSettingsForm name={user.name} />
            </AuthCard>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
