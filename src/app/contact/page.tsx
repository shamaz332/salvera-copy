import type { Metadata } from "next";
import { siteConfig, whatsappUrl } from "@/lib/site";
import { IconWhatsApp } from "@/components/Icons";
import { Reveal } from "@/components/motion/Reveal";
import { HoverScale } from "@/components/motion/HoverScale";

export const metadata: Metadata = {
  title: "Contact — SALVÉRA",
  description:
    "Get in touch with Salvéra for styling enquiries, bespoke commissions, or press.",
};

export default function ContactPage() {
  return (
    <div className="px-6 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-xl text-center">
        <Reveal>
          <h1 className="font-serif text-4xl tracking-wide-xl text-gold md:text-5xl">
            CONTACT
          </h1>
          <p className="mt-6 text-sm leading-relaxed text-muted">
            For styling enquiries, bespoke commissions, or press, we would love
            to hear from you.
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-col items-center gap-8 sm:flex-row sm:justify-center sm:gap-16">
            <div>
              <p className="text-xs tracking-wide-xl uppercase text-foreground/80">
                WhatsApp
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-sm text-gold hover:underline"
              >
                <IconWhatsApp className="h-4 w-4" />
                Message us
              </a>
            </div>
            <div>
              <p className="text-xs tracking-wide-xl uppercase text-foreground/80">
                Email
              </p>
              <a
                href={`mailto:${siteConfig.email}`}
                className="mt-2 block text-sm text-gold hover:underline"
              >
                {siteConfig.email}
              </a>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.3}>
          <HoverScale className="mt-9 inline-block">
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-block border border-gold bg-gold px-9 py-3.5 text-xs tracking-wide-xl uppercase text-background transition-opacity hover:opacity-90"
            >
              Email Us
            </a>
          </HoverScale>
        </Reveal>

        <Reveal delay={0.4}>
          <p className="mt-14 text-sm text-muted">{siteConfig.legalName}</p>
        </Reveal>
      </div>
    </div>
  );
}
