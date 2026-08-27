"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { footerLinks, siteConfig } from "@/lib/site";
import { useCookieConsent } from "@/context/CookieConsentContext";

export function Footer() {
  const { openPreferences } = useCookieConsent();
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-4 md:px-10">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            {siteConfig.tagline} — handcrafted luxury fashion designed and
            styled in London.
          </p>
        </div>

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
              <a href={`tel:${siteConfig.phone.replace(/\s+/g, "")}`} className="hover:text-gold">
                {siteConfig.phone}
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

      <div className="px-6 py-8 md:px-10">
        <p className="text-xs text-muted">
          © {year} {siteConfig.legalName}. All rights reserved. {" "}
          {siteConfig.companyLegalName}, registered in England &amp; Wales,
          company no. {siteConfig.companyNumber}.
        </p>
      </div>
    </footer>
  );
}
