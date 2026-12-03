"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { ui } from "../lib/site";
import { useLang } from "./Lang";

export default function Gallery({ items }) {
  const { lang } = useLang();
  const t = ui[lang];
  const [open, setOpen] = useState(null);
  const closeRef = useRef(null);
  const lastRef = useRef(null);
  useEffect(() => {
    if (open === null) return;
    const k = (e) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const dir = (e.key === "ArrowRight") === (lang !== "ar") ? 1 : -1;
        setOpen((i) => (i + dir + items.length) % items.length);
      }
    };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    if (closeRef.current) closeRef.current.focus();
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
      if (lastRef.current) lastRef.current.focus();
    };
  }, [open === null, lang, items.length]);
  const cur = open !== null ? items[open] : null;
  return (
    <>
      <ul className="gal">
        {items.map((it, i) => (
          <li className="gal-item" key={i}>
            <button type="button" className="gal-img" aria-label={`${t.openImg}: ${it.title[lang]}`} onClick={(e) => { lastRef.current = e.currentTarget; setOpen(i); }}>
              <img src={it.img} alt={it.alt[lang]} width={it.w} height={it.h} loading="lazy" />
            </button>
            <div className="gal-cap">
              <h3>{it.title[lang]}</h3>
              <p>{it.cap[lang]}</p>
              <div className="links nomt">
                {it.url && <a href={it.url} target="_blank" rel="noopener noreferrer">{t.viewDesign}</a>}
                {it.page && <Link href={it.page}>{t.more}</Link>}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {cur && createPortal(
        <div className="lb" role="dialog" aria-modal="true" aria-label={cur.title[lang]} onClick={() => setOpen(null)}>
          <button type="button" ref={closeRef} className="lb-x" aria-label={t.close} onClick={() => setOpen(null)}>×</button>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={cur.img} alt={cur.alt[lang]} />
            <figcaption><strong>{cur.title[lang]}</strong> {cur.cap[lang]}</figcaption>
          </figure>
        </div>
        , document.body)}
    </>
  );
}
