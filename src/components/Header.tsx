"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Logo } from "./Logo";
import { CartButton } from "./CartDrawer";
import { navLinks } from "@/lib/site";
import { IconClose, IconMenu } from "./Icons";
import { useDialogA11y } from "./useDialogA11y";
import { logoutAction } from "@/app/actions/auth";

type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
};

export function Header() {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null | undefined>(undefined);
  const pathname = usePathname();
  const lastY = useRef(0);
  const menuRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const delta = latest - lastY.current;
    if (latest < 80) {
      setHidden(false);
    } else if (delta > 4) {
      setHidden(true);
    } else if (delta < -4) {
      setHidden(false);
    }
    lastY.current = latest;
  });

  const closeMenu = () => setMenuOpen(false);
  useDialogA11y(menuRef, menuOpen, closeMenu);

  useEffect(() => {
    // Header lives in the root layout and isn't remounted by client-side route
    // changes, so re-checking on every pathname change is what picks up a fresh
    // session right after signing in or out (both land here via a redirect, not
    // a full page load).
    let cancelled = false;

    fetch("/api/auth/me")
      .then((res) => res.json().catch(() => null))
      .then((body) => {
        if (!cancelled) {
          setUser(body?.user ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const authLink = user ? (
    <div className="flex items-center gap-4">
      <Link
        href={user.role === "admin" ? "/admin" : "/account"}
        prefetch={false}
        className="text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
      >
        {user.role === "admin" ? "Dashboard" : "Account"}
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
        >
          Sign Out
        </button>
      </form>
    </div>
  ) : (
    <Link
      href="/login"
      prefetch={false}
      className="text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
    >
      Sign In
    </Link>
  );

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="sticky top-0 z-40 bg-background/90 backdrop-blur"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="-ml-2 flex h-11 w-11 items-center justify-center text-foreground/80 transition-colors hover:text-gold lg:hidden"
            >
              <IconMenu className="h-5 w-5" />
            </button>
            <Logo />
          </div>

          <div className="hidden items-center gap-8 lg:flex">
            <nav className="flex items-center gap-9">
              {navLinks.map((link) =>
                "children" in link && link.children ? (
                  <div key={link.href} className="group/menu relative py-1">
                    <Link
                      href={link.href}
                      className="group relative text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
                    >
                      {link.label}
                      <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 ease-out group-hover:scale-x-100 group-hover/menu:scale-x-100" />
                    </Link>
                    <div className="invisible absolute left-1/2 top-full z-50 w-44 -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-150 group-hover/menu:visible group-hover/menu:opacity-100 group-focus-within/menu:visible group-focus-within/menu:opacity-100">
                      <div className="border border-hairline bg-background/95 py-2 shadow-xl backdrop-blur">
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block px-4 py-2 text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:bg-hairline/30 hover:text-gold"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group relative py-1 text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
                  >
                    {link.label}
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 ease-out group-hover:scale-x-100" />
                  </Link>
                )
              )}
            </nav>
            {authLink}
            <CartButton />
          </div>

          <div className="flex items-center gap-4 lg:hidden">
            {authLink}
            <CartButton />
          </div>
        </div>
      </motion.header>

      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          menuOpen ? "visible" : "invisible delay-300"
        }`}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={closeMenu}
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          ref={menuRef}
          role="dialog"
          aria-modal={menuOpen}
          aria-label="Menu"
          className={`absolute left-0 top-0 flex h-full w-full max-w-xs flex-col border-r border-hairline bg-surface transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-6 py-5">
            <span className="font-serif text-lg tracking-wide-xl text-gold">
              MENU
            </span>
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="-mr-2 flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-gold"
            >
              <IconClose className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-col px-2 py-2">
            {navLinks.map((link) => (
              <div key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="block px-4 py-3.5 text-sm tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
                {"children" in link && link.children && (
                  <div className="flex flex-col border-l border-hairline/60 ml-4 pl-2 mb-1">
                    {link.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={closeMenu}
                        className="px-4 py-2 text-xs tracking-wide-xl uppercase text-muted transition-colors hover:text-gold"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="mt-2 border-t border-hairline pt-2">
              {user ? (
                <>
                  <Link
                    href={user.role === "admin" ? "/admin" : "/account"}
        prefetch={false}
                    onClick={closeMenu}
                    className="block px-4 py-3.5 text-sm tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
                  >
                    {user.role === "admin" ? "Dashboard" : "Account"}
                  </Link>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      onClick={closeMenu}
                      className="w-full px-4 py-3.5 text-left text-sm tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
                    >
                      Sign Out
                    </button>
                  </form>
                </>
              ) : (
                <Link
                  href="/login"
      prefetch={false}
                  onClick={closeMenu}
                  className="block px-4 py-3.5 text-sm tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
                >
                  Sign In
                </Link>
              )}
            </div>
          </nav>
        </aside>
      </div>
    </>
  );
}
