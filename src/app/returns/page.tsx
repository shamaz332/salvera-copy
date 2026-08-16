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

        <div className="mt-9 border border-gold/40 bg-surface p-5 text-sm leading-relaxed text-muted">
          <strong className="text-foreground">Legal note — please review before launch.</strong>{" "}
          UK consumers generally have a statutory 14-day right to cancel and
          receive a full refund on standard, non-customised online purchases
          under the Consumer Contracts Regulations 2013. The made-to-measure
          carve-out above is fine, since bespoke goods are exempt — but a
          blanket &ldquo;exchange only, no refunds&rdquo; policy for
          ready-to-wear stock sizes likely isn&rsquo;t fully enforceable as
          written. Recommend having a solicitor confirm this policy before
          the site starts taking real orders.
        </div>

        <p className="mt-9 text-sm leading-relaxed text-muted">
          {siteConfig.companyLegalName}, company no.{" "}
          {siteConfig.companyNumber}, {siteConfig.contactAddress}.
        </p>
      </div>
    </div>
  );
}
