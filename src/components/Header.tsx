"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { Logo } from "./Logo";
import { CartButton } from "./CartDrawer";
import { navLinks } from "@/lib/site";
import { IconClose, IconMenu } from "./Icons";
import { useDialogA11y } from "./useDialogA11y";

export function Header() {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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

          <nav className="hidden items-center gap-9 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group relative py-1 text-xs tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
              >
                {link.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 ease-out group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <CartButton />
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
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="px-4 py-3.5 text-sm tracking-wide-xl uppercase text-foreground/80 transition-colors hover:text-gold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </>
  );
}
