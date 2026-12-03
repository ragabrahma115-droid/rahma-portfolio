"use client";
import Link from "next/link";
import { site, ui } from "../lib/site";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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

const PH = {
  en: { change: "Change photo", remove: "Remove photo", busy: "Uploading...", done: "Photo saved", fail: "Could not save", label: "Profile photo", cancel: "Close" },
  ar: { change: "غيّري الصورة", remove: "شيل الصورة", busy: "جاري الرفع...", done: "اتحفظت الصورة", fail: "ما اتحفظتش", label: "الصورة الشخصية", cancel: "إغلاق" },
};

// Owner-only photo button. Visitors never see it: it appears only when the browser holds a
// Supabase session for the owner account (signed in once at /admin). The picture is uploaded
// to Supabase storage and saved in the profile row, so it persists for everyone.
function PhotoButton({ lang }) {
  const t = PH[lang];
  const { profile, setProfile } = useRemote();
  const [owner, setOwner] = useState(false);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  useEffect(() => {
    let off = () => {};
    let keys = [];
    try { keys = Object.keys(localStorage); } catch (e) {}
    if (!keys.some((k) => /^sb-.*auth-token/.test(k))) return;
    import("../lib/supabase").then(({ supabase, OWNER_EMAIL }) => {
      const check = (s) => setOwner(!!(s && s.user && s.user.email && s.user.email.toLowerCase() === OWNER_EMAIL.toLowerCase()));
      supabase().auth.getSession().then(({ data }) => check(data.session));
      const { data } = supabase().auth.onAuthStateChange((_e, s) => check(s));
      off = () => data.subscription.unsubscribe();
    });
    return () => off();
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open]);
  const save = async (url) => {
    const { supabase } = await import("../lib/supabase");
    const { error } = await supabase().from("profile").upsert({ id: 1, photo_url: url, updated_at: new Date().toISOString() });
    if (error) throw error;
    setProfile({ photo_url: url });
  };
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true); setNote(t.busy);
    try { const { uploadImage } = await import("../lib/upload"); await save(await uploadImage(f, 800, "profile")); setNote(t.done); setOpen(false); }
    catch (er) { setNote(t.fail + (er && er.message ? ": " + er.message : "")); }
    setBusy(false);
  };
  const remove = async () => {
    setBusy(true); setNote(t.busy);
    try { await save(null); setNote(""); setOpen(false); } catch (er) { setNote(t.fail); }
    setBusy(false);
  };
  const has = profile && profile.photo_url;
  const face = has ? <img className="mono avatar" src={profile.photo_url} alt="" /> : <Monogram />;
  if (!owner) return <Link href="/" aria-label="Home">{face}</Link>;
  return (
    <span className="pbtn-wrap">
      <button type="button" className="pbtn" aria-label={t.label} aria-haspopup="menu" aria-expanded={open} onClick={() => { setOpen(!open); setNote(""); }}>
        {face}
        <span className="pcam" aria-hidden="true"><svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.6" /></svg></span>
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      {open && (
        <div className="pmenu" role="menu">
          <button type="button" role="menuitem" disabled={busy} onClick={() => input.current && input.current.click()}>{t.change}</button>
          {has && <button type="button" role="menuitem" disabled={busy} onClick={remove}>{t.remove}</button>}
          {note && <p role="status">{note}</p>}
          <button type="button" role="menuitem" onClick={() => setOpen(false)}>{t.cancel}</button>
        </div>
      )}
    </span>
  );
}

export default function Header({ hasCerts }) {
  const { lang, setLang } = useLang();
  const t = ui[lang];
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const ids = ["about", "skills", "projects", "experience", ...(hasCerts ? ["certificates"] : []), "contact"];
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (pathname && pathname.startsWith("/projects")) { setActive("projects"); return; }
    if (pathname !== "/") { setActive(""); return; }
    const onS = () => {
      let cur = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) cur = id;
      }
      setActive(cur);
    };
    onS();
    window.addEventListener("scroll", onS, { passive: true });
    return () => window.removeEventListener("scroll", onS);
  }, [pathname, hasCerts]);
  if (pathname && pathname.startsWith("/admin")) return null;
  return (
    <>
    <a className="skip" href="#top">{t.skip}</a>
    <header className={"nav" + (scrolled ? " scrolled" : "")}>
      <div className="brand"><PhotoButton lang={lang} /><Link href="/">{site.name[lang]}</Link></div>
      <nav>
        {ids.map((id) => <Link key={id} href={"/#" + id} className={active === id ? "cur" : undefined} aria-current={active === id ? "true" : undefined}>{t.nav[id]}</Link>)}
        <div className="ctl">
          <div className="langs" dir="ltr" role="group" aria-label="Language">
          <button type="button" lang="ar" className={"lopt" + (lang === "ar" ? " on" : "")} aria-pressed={lang === "ar"} onClick={() => setLang("ar")}>AR</button>
          <button type="button" lang="en" className={"lopt" + (lang === "en" ? " on" : "")} aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
        </div>
          <ThemeToggle lang={lang} />
        </div>
      </nav>
    </header>
    </>
  );
}

const FT = { en: { email: "Email", tag: "UI/UX Designer · Web Developer", top: "Back to top" }, ar: { email: "الإيميل", tag: "مصممة واجهات · مطورة ويب", top: "لفوق" } };

export function Footer() {
  const { lang } = useLang();
  const pathname = usePathname();
  if (pathname && pathname.startsWith("/admin")) return null;
  const c = site.contact, f = FT[lang], t = ui[lang];
  const icon = (d) => <svg className="sicon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d={d} /></svg>;
  return (
    <footer className="footer">
      <div className="foot-in">
        <div className="foot-id">
          <strong>{site.name[lang]}</strong>
          <span>{f.tag}</span>
        </div>
        <ul className="foot-links">
          <li><a href={c.linkedin} target="_blank" rel="noopener noreferrer">{icon("M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z")}<span>{t.linkedin}</span></a></li>
          <li><a href={c.github} target="_blank" rel="noopener noreferrer">{icon("M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12")}<span>GitHub</span></a></li>
          <li className="foot-mail"><a href={`mailto:${c.email}`}><svg className="sicon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6.5L20.5 7" /></svg><span>{f.email}</span></a></li>
        </ul>
      </div>
      <p className="foot-copy">© {new Date().getFullYear()} {site.name[lang]}</p>
    </footer>
  );
}
