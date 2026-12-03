"use client";
import Link from "next/link";
import { useRef, useEffect } from "react";
import { site, ui } from "../lib/site";
import { useLang } from "./Lang";
import ProjectMedia from "./ProjectMedia";
import { useRemote } from "./Data";
import { fromRow } from "../lib/remote";
import Reveal from "./Reveal";

export default function Site({ projects: builtin, certificates, cv, hasPhoto }) {
  const { lang } = useLang();
  const t = ui[lang];
  const c = site.contact;
  const pick = (o) => o[lang];
  const remote = useRemote();
  const heroRef = useRef(null);
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !window.matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)").matches) return;
    const btns = [...el.querySelectorAll(".btn")];
    const fns = btns.map((b) => {
      const mv = (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = `translate(${(dx * 8).toFixed(1)}px,${(dy * 6).toFixed(1)}px)`;
      };
      const lv = () => { b.style.transform = ""; };
      b.addEventListener("pointermove", mv); b.addEventListener("pointerleave", lv);
      return () => { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerleave", lv); };
    });
    return () => fns.forEach((f) => f());
  }, []);
  // Built-in projects first, database projects appended.
  const projects = [...builtin, ...remote.projects.map(fromRow)].filter((p) => !p.hidden);
  const hasCerts = certificates.length > 0;
  const projBySlug = (slug) => builtin.find((p) => p.slug === slug) || projects.find((p) => p.slug === slug);

  return (
    <main id="top">
      <section className="hero" ref={heroRef}>
        <div className="hero-text">
        <h1>{pick(site.name)}</h1>
        <p className="eyebrow">{pick(site.role)}</p>
        <p className="tagline">{pick(site.tagline)}</p>
        <div className="cta">
          <a className="btn primary" href="#projects">{t.view}</a>
          <a className="btn" href="#contact">{t.contactMe}</a>
          {cv && <a className="btn" href="/cv.pdf" download>{t.cv}</a>}
        </div>
        </div>
      </section>

      <div className="strip" dir="ltr" aria-label="Projects">
        <div className="strip-track">
          {[0, 1].map((g) => (
            <ul className="strip-group" key={g} aria-hidden={g === 1 ? "true" : undefined}>
              {[0, 1].flatMap((rep) => projects.map((p) => {
                const title = (lang === "ar" && p.title_ar) || p.title;
                const tab = g === 0 && rep === 0 ? 0 : -1;
                const inner = p.image_url
                  ? <img src={p.image_url} alt="" loading="lazy" draggable="false" />
                  : <span className="strip-art"><span className="sa-title">{title}</span></span>;
                const ext = !p.slug && p.link_url;
                const href = p.slug ? "/projects/" + p.slug : p.link_url || "#projects";
                return (
                  <li key={rep + p.id}>
                    {p.slug || !ext
                      ? <Link tabIndex={tab} aria-label={title} href={href}>{inner}</Link>
                      : <a tabIndex={tab} aria-label={title} href={href} target="_blank" rel="noopener noreferrer">{inner}</a>}
                  </li>
                );
              }))}
            </ul>
          ))}
        </div>
      </div>

      <Reveal as="section" id="about" className="section">
        <h2>{t.sec.about}</h2>
        <div className={"about-wrap" + (hasPhoto ? " has-photo" : "")}>
          <div className="about">
            {site.about.map((para, i) => <p className="lead" key={i}>{pick(para)}</p>)}
          </div>
          {hasPhoto && <img className="about-photo" src="/profile.jpg" alt={pick(site.name)} />}
        </div>
        <h3>{t.edu}</h3>
        <ul className="timeline">
          {site.education.map((e, i) => (
            <li key={i}><strong>{pick(e.title)}</strong><span>{pick(e.place)}</span>{e.period && <em>{e.period}</em>}</li>
          ))}
        </ul>
      </Reveal>

      <Reveal as="section" id="skills" className="section skills-sec">
        <h2>{t.sec.skills}</h2>
        <div className="skgrid">
          {site.skills.map((g, gi) => (
            <div className="skcard" key={gi}>
              <h3>{pick(g.group)}</h3>
              <ul className="skchips">
                {g.items.map((x, k) => <li key={k} dir="auto">{pick(x)}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>

      <section id="projects" className="section">
        <h2>{t.sec.projects}</h2>
        <div className="pmq" dir={lang === "ar" ? "rtl" : "ltr"}><div className="pmq-track">{[0].map((k) => (<div className="pmq-group" key={k} aria-hidden={k === 1 ? "true" : undefined}>
          {projects.map((p, i) => {
            const href = p.slug ? "/projects/" + p.slug : null;
            const media = <ProjectMedia p={p} index={i} lang={lang} still />;
            return (
              <Reveal as="article" className="project" key={p.id}>
                {href ? <Link href={href} tabIndex={-1} aria-hidden="true">{media}</Link> : media}
                <div className="pbody" dir={lang === "ar" ? "rtl" : "ltr"}>
                  <h3>{href ? <Link href={href}>{(lang === "ar" && p.title_ar) || p.title}</Link> : (lang === "ar" && p.title_ar) || p.title}</h3>
                  <p>{(lang === "ar" && p.description_ar) || p.description}</p>
                  <div className="chips">{(p.tags || []).map((x, j) => <span className="chip" dir="auto" key={j}>{x}</span>)}</div>
                  <div className="links">
                    {href && <Link className="pbtn" href={href}>{lang === "ar" ? "عرض المشروع" : "View project"}</Link>}
                    {p.view_url && <a href={p.view_url} target="_blank" rel="noopener noreferrer">{t.viewDesign}</a>}
                    {(p.extra_links || []).map((x, k) => <a key={k} href={x.url} target="_blank" rel="noopener noreferrer">{x[lang]}</a>)}
                    {p.link_url && <a href={p.link_url} target="_blank" rel="noopener noreferrer">{t.visit}</a>}
                    {p.live_url && <a href={p.live_url}>Live</a>}
                    {p.repo_url && <a href={p.repo_url}>Code</a>}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>))}</div></div>
      </section>

      <Reveal as="section" id="experience" className="section">
        <h2>{t.sec.experience}</h2>
        <ul className="exp">
          {site.experience.map((e, i) => {
            const proj = projBySlug(e.slug);
            return (
              <li key={i}>
                <div className="exp-head">
                  <strong>{pick(e.role)}</strong>
                  <span className="exp-org" dir="auto">{pick(e.org)}</span>
                  {e.status && <em>{pick(e.status)}</em>}
                </div>
                <p>{pick(e.text)}</p>
                {proj && <Link className="textlink" href={"/projects/" + e.slug}>{t.more}</Link>}
              </li>
            );
          })}
        </ul>
      </Reveal>

      {hasCerts && (
        <Reveal as="section" id="certificates" className="section">
          <h2>{t.sec.certificates}</h2>
          <ul className="exp">
            {certificates.map((x) => (
              <li key={x.id}>
                <div className="exp-head">
                  <strong dir="auto">{(lang === "ar" && x.title_ar) || x.title}</strong>
                  <span className="exp-org" dir="auto">{(lang === "ar" && x.issuer_ar) || x.issuer}</span>
                  {x.issued_on && <em>{(lang === "ar" && x.issued_on_ar) || x.issued_on}</em>}
                </div>
                {x.url && <a className="textlink" href={x.url} target="_blank" rel="noopener noreferrer">{lang === "ar" ? "عرض الشهادة" : "View certificate"}</a>}
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      <section id="contact" className="section csec">
        <div className="closing">
          <h2 className="chead">{t.cHead}</h2>
          <p className="lead">{t.cLead}</p>
          <p className="cemail"><a className="cemail-link" href={`mailto:${c.email}`}><bdi dir="ltr">{c.email}</bdi></a></p>
          <div className="contact">
            <a className="btn primary" href={`mailto:${c.email}`}>{t.emailMe}</a>
            {cv && <a className="btn" href="/cv.pdf" download>{t.cv}</a>}
          </div>
        </div>
      </section>
    </main>
  );
}
