"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState, useRef } from "react";
import { ShieldCheck, LayoutDashboard, ScrollText, Sun, Moon, Globe, ChevronDown } from "lucide-react";
import { useLang } from "@/components/layout/LanguageProvider";

const LANG_FLAGS = { en: "🇺🇸", hi: "🇮🇳", mr: "🇮🇳", te: "🇮🇳" };
const LANG_NAMES = { en: "EN", hi: "हिंदी", mr: "मराठी", te: "తెలుగు" };

export default function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const dropRef = useRef(null);
  const { lang, setLang, t, supportedLangs } = useLang();

  useEffect(() => setMounted(true), []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (pathname === "/") return null;

  const isDark = mounted && resolvedTheme === "dark";

  const navLinks = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/consents",  label: t.nav.consents,  icon: ScrollText },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/90 backdrop-blur-xl transition-colors">
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between py-3">

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="bg-primary/10 p-2.5 rounded-xl border border-primary/20 group-hover:bg-primary/25 transition-all">
            <ShieldCheck className="w-5 h-5 text-primary" />
          </div>
          <span className="text-2xl font-black gradient-text tracking-tight uppercase">{t.nav.brand}</span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-base font-semibold transition-all ${
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right: language + theme + session */}
        <div className="flex items-center gap-3">

          {/* ── Language picker ── */}
          {mounted && (
            <div className="relative" ref={dropRef}>
              <button
                onClick={() => setLangOpen((o) => !o)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border/60 bg-card text-sm font-semibold text-foreground hover:bg-accent transition-all"
                aria-label="Switch language"
              >
                <Globe className="w-3.5 h-3.5 text-primary" />
                <span>{LANG_FLAGS[lang]} {LANG_NAMES[lang]}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${langOpen ? "rotate-180" : ""}`} />
              </button>

              {langOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-2xl border border-border bg-background shadow-2xl py-1.5 z-[100]">
                  {supportedLangs.map((code) => (
                    <button
                      key={code}
                      onClick={() => { setLang(code); setLangOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-accent ${
                        lang === code ? "text-primary bg-primary/8" : "text-foreground"
                      }`}
                    >
                      <span>{LANG_FLAGS[code]}</span>
                      <span>{t.landing.languages?.[code] ?? code}</span>
                      {lang === code && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Theme toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="w-8 h-8 rounded-lg border border-border/60 bg-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          )}

          {/* Session badge */}
          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-border/60">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-indigo-400 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-foreground/70">{t.nav.guestSession}</p>
              <p className="text-[10px] text-muted-foreground">{t.nav.anonymous}</p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
