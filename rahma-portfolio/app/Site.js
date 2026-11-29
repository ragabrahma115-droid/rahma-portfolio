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
          <p className="findme">{t.findMe}{" "}
            <a href={c.github} target="_blank" rel="noopener noreferrer"><svg className="sicon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg><span>GitHub</span></a>{" "}
            <span aria-hidden="true">·</span>{" "}
            <a href={c.linkedin} target="_blank" rel="noopener noreferrer"><svg className="sicon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg><span>{t.linkedin}</span></a>
          </p>
        </div>
      </section>
    </main>
  );
}
