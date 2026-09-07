import { redirect } from "next/navigation";

export default function LegacyResetTokenPage() {
  redirect("/reset-password");
}

