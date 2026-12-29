"use client";

import { RouteLink as Link } from "@/app/RouteTransition";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useT, type Dict } from "@/src/lib/i18n";
import { SHOW_LANDING_EPILOGUE } from "@/src/lib/landing";
import { solscanAccountUrl } from "@/src/lib/toro";

type NavLabelKey = keyof Dict["nav"];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { locale, setLocale, t } = useT();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || window.matchMedia("(min-width: 80rem)").matches) return;

    // Hidden mobile links cannot trigger Next.js viewport prefetching.
    const prefetch = () => {
      router.prefetch("/trustgraph");
      router.prefetch("/contact");
    };
    const idle = window.requestIdleCallback?.(prefetch, { timeout: 2000 });
    if (idle !== undefined) return () => window.cancelIdleCallback(idle);
    const timer = window.setTimeout(prefetch, 1000);
    return () => window.clearTimeout(timer);
  }, [router]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const links: { href: string; label: NavLabelKey }[] = [
    { href: "/", label: "home" },
    { href: "/explorer", label: "explorer" },
    { href: "/#docs", label: "docs" },
    { href: "/#about", label: "about" },
    ...(SHOW_LANDING_EPILOGUE ? [{ href: "/#team", label: "team" as const }] : []),
    { href: "/trustgraph", label: "reviewGraph" },
    { href: "/contact", label: "contact" },
  ];
  const controlClass = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-white/15 text-white/80 hover:text-white";

  return (
    <nav
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || menuOpen
          ? "bg-[#0a1628]/90 backdrop-blur-md"
          : "bg-[#0a1628]/45 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6 xl:gap-4 xl:px-10 xl:py-5">
        <Link href="/" onClick={() => setMenuOpen(false)} className="flex min-h-11 shrink-0 items-center gap-3">
          <img src="/toro-nav-logo.webp" alt="TORO" className="h-8 w-auto object-contain xl:h-10" />
          <span aria-hidden="true" className="hidden text-xl font-semibold tracking-tight text-white sm:inline">
            TORO
          </span>
        </Link>

        <button
          ref={menuButton}
          type="button"
          aria-label={locale === "en" ? "Navigation menu" : "Menu điều hướng"}
          aria-expanded={menuOpen}
          aria-controls="toro-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className={`${controlClass} ml-auto xl:hidden`}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>

        <div
          id="toro-navigation"
          className={`${menuOpen ? "grid" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-3.75rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-[#0a1628] px-3 py-2 text-sm shadow-xl sm:px-6 xl:relative xl:inset-auto xl:left-[5%] xl:flex xl:max-h-none xl:items-center xl:gap-5 xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none`}
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              prefetch
              aria-current={href === pathname ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-3 font-medium text-white/75 hover:bg-white/5 hover:text-white aria-[current=page]:text-gold xl:min-h-0 xl:rounded-none xl:px-0 xl:whitespace-nowrap xl:hover:bg-transparent"
            >
              {t.nav[label]}
            </Link>
          ))}
          <a
            href={solscanAccountUrl()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="flex min-h-11 items-center rounded-lg px-3 font-medium text-white/75 hover:bg-white/5 hover:text-white xl:hidden"
          >
            {t.nav.contracts}
          </a>
        </div>

        <div className="flex items-center gap-2 xl:gap-3">
          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "vi" : "en")}
            className={`${controlClass} w-11 shrink-0 font-mono-data text-xs tracking-wider`}
            aria-label={locale === "en" ? "Switch to Vietnamese" : "Chuyển sang tiếng Anh"}
          >
            {locale === "en" ? "VI" : "EN"}
          </button>
          <a
            href={solscanAccountUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-11 items-center justify-center rounded-lg border border-white/15 px-4 text-center text-sm font-medium text-white/75 hover:text-white xl:inline-flex"
          >
            {t.nav.contracts}
          </a>
          <Link
            href="/explorer"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-ocean px-3 text-center text-sm font-semibold text-deep hover:bg-ocean/90 xl:px-5"
          >
            {t.nav.startTracing}
          </Link>
        </div>
      </div>
    </nav>
  );
}
