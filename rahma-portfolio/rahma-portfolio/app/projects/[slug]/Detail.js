"use client";
import Link from "next/link";
import { ui, processes } from "../../../lib/site";
import { useLang } from "../../Lang";
import ProjectMedia from "../../ProjectMedia";

export default function Detail({ p, index }) {
  const { lang } = useLang();
  const t = ui[lang];
  const d = p.detail || {};
  const pick = (o) => (o ? o[lang] || o.en : null);
  const proc = p.process_key ? processes[p.process_key] : null;
  const title = (lang === "ar" && p.title_ar) || p.title;
  const overview = pick(d.overview) || (lang === "ar" && p.description_ar) || p.description;
  const hasLinks = p.view_url || (p.extra_links || []).length > 0 || p.live_url || p.repo_url;

  return (
    <main className="detail">
      <Link className="back" href="/#projects">{lang === "ar" ? "→" : "←"} {t.d.back}</Link>
      <h1 className="dtitle">{title}</h1>
      <div className="chips">
        {p.status === "in_progress" && <span className="chip solid">{t.progress}</span>}
        {(p.tags || []).map((x, j) => <span className="chip" dir="auto" key={j}>{x}</span>)}
      </div>
      <div className="dhero"><ProjectMedia p={p} index={index} lang={lang} badge={false} still /></div>

      <section className="dsec"><h2>{t.d.overview}</h2><p>{overview}</p></section>
      {d.role && <section className="dsec"><h2>{t.d.role}</h2><p>{pick(d.role)}</p></section>}
      {(d.did || []).length > 0 && (
        <section className="dsec"><h2>{t.d.did}</h2>
          <ul className="dlist">{d.did.map((x, i) => <li key={i}>{pick(x)}</li>)}</ul>
        </section>
      )}

      {p.video_url && (
        <section className="dsec"><h2>{t.d.video}</h2>
          <video className="dvideo" src={p.video_url} poster={p.image_url || undefined} controls muted loop playsInline preload="metadata" />
        </section>
      )}

      {(p.versions || []).length > 0 && (
        <section className="dsec"><h2>{lang === "ar" ? "النسخ" : "Versions"}</h2>
          <div style={{ display: "grid", gap: "40px", marginTop: "20px" }}>
            {p.versions.map((v, i) => (
              <div key={i} style={{ padding: "28px", borderRadius: "20px", border: "1px solid rgba(100,116,139,.25)", display: "grid", gap: "18px" }}>
                <h3 style={{ margin: 0, fontSize: "1.25rem" }}>{pick(v.title)}</h3>
                <p style={{ margin: 0, lineHeight: 1.8 }}>{pick(v.text)}</p>
                <video className="dvideo" style={{ aspectRatio: "16/9", maxWidth: "100%" }} src={v.video} poster={v.poster} controls playsInline preload="metadata" />
                {v.pdf && <div className="links" style={{ margin: 0 }}><a href={v.pdf} download={v.pdf.split("/").pop()}>{lang === "ar" ? "ملف PDF" : "PDF"}</a></div>}
              </div>
            ))}
          </div>
        </section>
      )}

      {proc && proc.kind === "grid" && (
        <section className="dsec"><h2>{t.d.process}</h2>
          <ol className="steps">
            {proc.steps.map((st, i) => (
              <li className="step" key={i}>
                <img src={proc.base + (i + 1) + proc.ext} alt={pick(st.alt)} loading="lazy" />
                <p>{pick(st.cap)}</p>
              </li>
            ))}
          </ol>
        </section>
      )}
      {proc && proc.kind === "row" && (
        <section className="dsec"><h2>{t.d.process}</h2>
          <div className="mini-row">
            {proc.alts.map((alt, k) => <img key={k} src={proc.base + (k + 1) + proc.ext} alt={pick(alt)} loading="lazy" />)}
          </div>
          <p className="mini-cap">{pick(proc.cap)}</p>
        </section>
      )}

      {(p.tools || []).length > 0 && (
        <section className="dsec"><h2>{t.d.tools}</h2>
          <div className="chips">{(p.tools || []).map((x, j) => <span className="chip" dir="auto" key={j}>{x}</span>)}</div>
        </section>
      )}
      {d.outcome && <section className="dsec"><h2>{t.d.outcome}</h2><p>{pick(d.outcome)}</p></section>}
      {hasLinks && (
        <section className="dsec"><h2>{t.d.links}</h2>
          <div className="links nomt">
            {p.view_url && <a href={p.view_url} target="_blank" rel="noopener noreferrer">{t.viewDesign}</a>}
            {(p.extra_links || []).map((x, k) => <a key={k} href={x.url} target="_blank" rel="noopener noreferrer">{x[lang]}</a>)}
            {p.live_url && <a href={p.live_url}>Live</a>}
            {p.repo_url && <a href={p.repo_url}>Code</a>}
          </div>
        </section>
      )}
    </main>
  );
}
