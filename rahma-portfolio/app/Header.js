"use client";
import Link from "next/link";
import { site, ui } from "../lib/site";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLang } from "./Lang";
import { useRemote } from "./Data";

export function Monogram() {
  return (
    <svg className="mono" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#6D28D9" />
      <text x="20" y="27" textAnchor="middle" fontFamily="Cairo, sans-serif" fontWeight="800" fontSize="19" fill="#fff" letterSpacing="-1">RR</text>
    </svg>
  );
}

const THEME_LABEL = { en: "Toggle dark mode", ar: "تبديل الوضع الداكن" };

// Sun and moon are both rendered; CSS shows the right one from <html data-theme>, so the icon is
// correct from first paint (the theme itself is set by the inline script in layout.js).
export function ThemeToggle({ lang = "en" }) {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.dataset.theme === "dark"); }, []);
  const flip = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    setDark(next === "dark");
  };
  return (
    <button type="button" className="themebtn" onClick={flip} aria-label={THEME_LABEL[lang]} title={THEME_LABEL[lang]} aria-pressed={dark}>
      <svg className="ti-sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
      <svg className="ti-moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8z" /></svg>
    </button>
  );
}

export default function Header({ hasCerts }) {
  const { lang, setLang } = useLang();
  const t = ui[lang];
  const pathname = usePathname();
  const { profile } = useRemote();
  if (pathname && pathname.startsWith("/admin")) return null;
  const ids = ["about", "skills", "projects", "experience", ...(hasCerts ? ["certificates"] : []), "contact"];
  return (
    <header className="nav">
      <Link className="brand" href="/">{profile && profile.photo_url ? <img className="mono avatar" src={profile.photo_url} alt="" /> : <Monogram />}<span>{site.name[lang]}</span></Link>
      <nav>
        {ids.map((id) => <Link key={id} href={"/#" + id}>{t.nav[id]}</Link>)}
        <div className="ctl">
          <div className="langs" dir="ltr" role="group" aria-label="Language">
          <button type="button" lang="ar" className={"lopt" + (lang === "ar" ? " on" : "")} aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>AR</button>
          <button type="button" lang="en" className={"lopt" + (lang === "en" ? " on" : "")} aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
        </div>
          <ThemeToggle lang={lang} />
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  const { lang } = useLang();
  const pathname = usePathname();
  if (pathname && pathname.startsWith("/admin")) return null;
  return <footer className="footer">© {site.name[lang]}</footer>;
}
