"use client";
import Link from "next/link";
import { ui } from "../lib/site";
import { useLang } from "./Lang";

export default function NotFound() {
  const { lang } = useLang();
  const t = ui[lang];
  return (
    <main className="detail nf" id="top">
      <h1 className="dtitle">404</h1>
      <p>{t.notFound}</p>
      <Link className="btn primary" href="/">{t.home}</Link>
    </main>
  );
}
