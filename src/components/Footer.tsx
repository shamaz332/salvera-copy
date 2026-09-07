"use client";

import Link from "next/link";
import { footerLinks, siteConfig, whatsappUrl } from "@/lib/site";
import { IconWhatsApp } from "./Icons";
import { useCookieConsent } from "@/context/CookieConsentContext";

export function Footer() {
  const { openPreferences } = useCookieConsent();

  return (
    <footer>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3 md:px-10">
        <div>
          <h3 className="text-xs tracking-wide-xl uppercase text-gold">Shop</h3>
          <ul className="mt-4 space-y-2.5">
            {footerLinks.shop.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs tracking-wide-xl uppercase text-gold">
            Policies
          </h3>
          <ul className="mt-4 space-y-2.5">
            {footerLinks.policies.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={openPreferences}
                className="text-sm text-muted transition-colors hover:text-gold"
              >
                Cookie Settings
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs tracking-wide-xl uppercase text-gold">
            Contact
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold"
              >
                <IconWhatsApp className="h-4 w-4" />
                Message us on WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${siteConfig.email}`} className="hover:text-gold">
                {siteConfig.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
