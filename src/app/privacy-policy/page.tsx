import type { Metadata } from "next";
import { privacyPolicyBody, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy — SALVÉRA",
  description: "How Salvéra collects, uses, and protects your personal data.",
};

function ContactAddress() {
  return (
    <p className="mt-3 text-sm leading-relaxed text-muted">
      {siteConfig.companyLegalName}
      <br />
      Company number: {siteConfig.companyNumber}
      <br />
      {siteConfig.contactAddress}
    </p>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
          PRIVACY POLICY
        </h1>
        <p className="mt-4 text-xs tracking-wide-xl uppercase text-muted">
          Last Updated: {privacyPolicyBody.lastUpdated}
        </p>

        {privacyPolicyBody.sections.map((section, i) => (
          <div key={section.heading} className="mt-9">
            <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
              {i + 1}. {section.heading}
            </h2>

            {section.body.map((paragraph, j) => (
              <p key={j} className="mt-3 text-sm leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}

            {"address" in section && section.address && <ContactAddress />}

            {"list" in section && section.list && (
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {section.list.map((item) => (
                  <li key={item} className="text-sm leading-relaxed text-muted">
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {"after" in section &&
              section.after?.map((paragraph, j) => (
                <p key={j} className="mt-3 text-sm leading-relaxed text-muted">
                  {paragraph}
                </p>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
