import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy — SALVÉRA",
  description: "How Salvéra collects, uses, and protects your personal data.",
};

const sections = [
  "Who We Are",
  "What Personal Data We Collect",
  "How We Use Your Data",
  "Legal Basis for Processing",
  "How We Share Your Data",
  "International Transfers",
  "How Long We Keep Your Data",
  "Your Rights Under UK GDPR",
  "Contact & Complaints",
];

export default function PrivacyPolicyPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
          PRIVACY POLICY
        </h1>

        <div className="mt-8 border border-gold/40 bg-surface p-5 text-sm leading-relaxed text-muted">
          <strong className="text-foreground">Placeholder — not yet legally reviewed.</strong>{" "}
          This page lists the sections a UK GDPR-compliant privacy policy
          needs. The actual wording should be drafted or checked by a
          solicitor (or a service such as the ICO&rsquo;s own guidance) before
          the site takes any customer orders or payment details, since this
          covers real personal and payment data.
        </div>

        <ol className="mt-9 space-y-4">
          {sections.map((section, i) => (
            <li key={section} className="text-sm text-foreground/90">
              <span className="text-gold">{i + 1}.</span> {section}
            </li>
          ))}
        </ol>

        <p className="mt-9 text-sm leading-relaxed text-muted">
          Data controller: {siteConfig.companyLegalName}, company no.{" "}
          {siteConfig.companyNumber}, {siteConfig.contactAddress}.
        </p>
      </div>
    </div>
  );
}
