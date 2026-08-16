import Link from "next/link";
import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service — SALVÉRA",
  description: "The terms governing orders and use of the Salvéra website.",
};

const sections = [
  "Orders & Acceptance",
  "Pricing & Payment",
  "Made-to-Order Lead Times",
  "Delivery & Shipping",
  "Your Right to Cancel (14-Day Cooling-Off Period)",
  "Faulty or Damaged Goods",
  "Intellectual Property",
  "Limitation of Liability",
  "Governing Law",
];

export default function TermsPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
          TERMS OF SERVICE
        </h1>

        <div className="mt-8 border border-gold/40 bg-surface p-5 text-sm leading-relaxed text-muted">
          <strong className="text-foreground">Placeholder — not yet legally reviewed.</strong>{" "}
          This page lists the sections required for a UK online retailer,
          including statutory rights under the Consumer Contracts
          Regulations (the 14-day cancellation right). The wording should be
          confirmed by a solicitor before the site goes live and starts
          taking payment.
        </div>

        <ol className="mt-9 space-y-4">
          {sections.map((section, i) => (
            <li key={section} className="text-sm text-foreground/90">
              <span className="text-gold">{i + 1}.</span> {section}
            </li>
          ))}
        </ol>

        <p className="mt-9 text-sm leading-relaxed text-muted">
          For exchanges and returns, see our{" "}
          <Link href="/returns" className="text-gold underline underline-offset-4">
            Returns &amp; Exchanges
          </Link>{" "}
          policy.
        </p>

        <p className="mt-9 text-sm leading-relaxed text-muted">
          {siteConfig.companyLegalName}, company no.{" "}
          {siteConfig.companyNumber}, {siteConfig.contactAddress}.
        </p>
      </div>
    </div>
  );
}
