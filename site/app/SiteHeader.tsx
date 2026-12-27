"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "./analyticsEvents";

export default function SiteHeader({ language, alternatePath }: { language: "ar" | "en"; alternatePath: string }) {
  const en = language === "en";
  const prefix = en ? "/en" : "";
  const home = prefix || "/";
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navigationRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    navigationRef.current?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)
        && !menuButtonRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);
  const links = [
    { href: home, label: en ? "Home" : "الرئيسية" },
    { href: `${prefix}/works`, label: en ? "Work" : "أعمالي" },
    { href: en ? "/editor-tools/?lang=en" : "/editor-tools/", label: en ? "Tools" : "أدوات المونتاج" },
    { href: `${prefix}/services/videography`, label: en ? "Videography" : "تصوير فيديو" },
    { href: `${prefix}/services`, label: en ? "Services" : "خدماتي" },
    { href: `${prefix}/about-hassn-editor`, label: en ? "About me" : "نبذة عني" },
    { href: `${prefix}/contact`, label: en ? "Contact" : "تواصل" },
  ];
  return <header className="site-header unified-header" dir="ltr">
    <a
      className="language-toggle"
      href={alternatePath}
      hrefLang={en ? "ar" : "en"}
      aria-label={en ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
      onClick={() => trackEvent("language_switch", { language: en ? "ar" : "en", page_path: pathname })}
    >
      <span lang={en ? "ar" : "en"}>{en ? "عربي" : "EN"}</span>
    </a>
    <Link prefetch={false} className="brand" href={home} aria-label={en ? "HASSN EDITOR home" : "الرئيسية — HASSN EDITOR"}>
      <span className="brand-mark"><img src="/hassn-logo-small.webp" alt="" width="46" height="36" /></span>
      <span>HASSN EDITOR</span>
    </Link>
    <button
      ref={menuButtonRef}
      className="mobile-menu-toggle"
      type="button"
      aria-expanded={open}
      aria-controls="main-navigation"
      aria-label={open ? (en ? "Close menu" : "إغلاق القائمة") : (en ? "Open menu" : "فتح القائمة")}
      onClick={() => setOpen(!open)}
    >
      <span>{en ? "Menu" : "القائمة"}</span>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d={open ? "M5 5l14 14M19 5L5 19" : "M3 5h18M3 12h18M3 19h18"} />
      </svg>
    </button>
    <nav ref={navigationRef} id="main-navigation" className={`site-nav ${open ? "open" : ""}`} aria-label={en ? "Main navigation" : "التنقل الرئيسي"} dir={en ? "ltr" : "rtl"}>
      {links.map(({ href, label }) => href.startsWith("/editor-tools/") ? (
        <a key={href} href={href} onClick={() => { setOpen(false); trackEvent("navigation_click", { destination: href, page_path: pathname }); }}>{label}</a>
      ) : <Link prefetch={false} key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => { setOpen(false); trackEvent("navigation_click", { destination: href, page_path: pathname }); }}>{label}</Link>)}
    </nav>
  </header>;
}
