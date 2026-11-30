"use client";
import Link from "next/link";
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
  // Built-in projects first, database projects appended.
  const projects = [...builtin, ...remote.projects.map(fromRow)];
  const hasCerts = certificates.length > 0;
  const skillNames = site.skills.flatMap((g) => g.items.map((x) => x.en));
  const projBySlug = (slug) => projects.find((p) => p.slug === slug);

  return (
    <main id="top">
      <section className="hero">
        <div className="hero-text">
        <h1>{pick(site.name)}</h1>
        <p className="eyebrow">{pick(site.role)}</p>
        <p className="open"><span className="dot" aria-hidden="true" />{pick(site.open)}</p>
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
        <p className="sr-only">{site.skills.map((g) => pick(g.group) + ": " + g.items.map(pick).join(", ")).join(". ")}</p>
        <div className="marquee" dir="ltr" aria-hidden="true">
          <div className="mtrack">
            {[0, 1].map((k) => (
              <ul className="mgroup" key={k}>
                {skillNames.map((x, i) => <li key={i} dir="auto"><span>{x}</span></li>)}
              </ul>
            ))}
          </div>
        </div>
      </Reveal>

      <section id="projects" className="section">
        <h2>{t.sec.projects}</h2>
        <div className="grid2">
          {projects.map((p, i) => {
            const href = p.slug ? "/projects/" + p.slug : null;
            const media = <ProjectMedia p={p} index={i} lang={lang} still />;
            return (
              <Reveal as="article" className="project" key={p.id}>
                {href ? <Link href={href} tabIndex={-1} aria-hidden="true">{media}</Link> : media}
                <div className="pbody">
                  <h3>{href ? <Link href={href}>{(lang === "ar" && p.title_ar) || p.title}</Link> : (lang === "ar" && p.title_ar) || p.title}</h3>
                  <p>{(lang === "ar" && p.description_ar) || p.description}</p>
                  <div className="chips">{(p.tags || []).map((x, j) => <span className="chip" dir="auto" key={j}>{x}</span>)}</div>
                  <div className="links">
                    {href && <Link href={href}>{t.more}</Link>}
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
        </div>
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
