import type { Metadata } from "next";
import { returnsPolicy, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Returns & Exchanges — SALVÉRA",
  description:
    "Salvéra's exchange and returns policy, including eligibility, timelines, and made-to-measure terms.",
};

export default function ReturnsPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
          RETURNS &amp; EXCHANGES
        </h1>
        <p className="mt-6 text-sm leading-relaxed text-muted">
          {returnsPolicy.intro}
        </p>

        {returnsPolicy.sections.map((section) => (
          <div key={section.heading} className="mt-9">
            <h2 className="text-sm tracking-wide-xl uppercase text-foreground">
              {section.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {section.body}
            </p>
          </div>
        ))}

        <p className="mt-9 text-sm leading-relaxed text-muted">
          Contact our styling concierge at{" "}
          <a
            href={`mailto:${siteConfig.stylingEmail}`}
            className="text-gold underline underline-offset-4"
          >
            {siteConfig.stylingEmail}
          </a>
          .
        </p>

        <p className="mt-9 text-sm leading-relaxed text-muted">
          {siteConfig.companyLegalName}, company no.{" "}
          {siteConfig.companyNumber}, {siteConfig.contactAddress}.
        </p>
      </div>
    </div>
  );
}
