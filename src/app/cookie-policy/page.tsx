import type { Metadata } from "next";
import { cookiePolicyBody, siteConfig } from "@/lib/site";
import { ManageCookiePreferencesButton } from "@/components/ManageCookiePreferencesButton";

export const metadata: Metadata = {
  title: "Cookie Policy — SALVÉRA",
  description: "How Salvéra uses cookies, and how to manage your preferences.",
};

export default function CookiePolicyPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
          COOKIE POLICY
        </h1>
        <p className="mt-4 text-xs tracking-wide-xl uppercase text-muted">
          Last Updated: {cookiePolicyBody.lastUpdated}
        </p>
        <p className="mt-6 text-sm leading-relaxed text-muted">
          {cookiePolicyBody.intro}
        </p>

        {cookiePolicyBody.sections.map((section) => (
          <div key={section.heading} className="mt-9">
            <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
              {section.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {section.body}
            </p>
          </div>
        ))}

        <div className="mt-9">
          <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
            Types of Cookies We Use
          </h2>
          <div className="mt-3 space-y-5">
            {cookiePolicyBody.cookieTypes.map((type) => (
              <div key={type.heading}>
                <h3 className="text-sm text-gold">{type.heading}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {type.body}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-9">
          <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
            Your Choices
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {cookiePolicyBody.choicesBody}
          </p>
          <ManageCookiePreferencesButton />
        </div>

        <div className="mt-9">
          <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
            Updates to This Policy
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {cookiePolicyBody.updatesBody}
          </p>
        </div>

        <div className="mt-9">
          <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
            Contact
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {siteConfig.companyLegalName}, company no.{" "}
            {siteConfig.companyNumber}. {siteConfig.contactAddress}.
          </p>
        </div>
      </div>
    </div>
  );
}
