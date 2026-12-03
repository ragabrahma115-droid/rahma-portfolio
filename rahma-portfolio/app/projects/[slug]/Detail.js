"use client";
import Link from "next/link";
import { ui, processes } from "../../../lib/site";
import { useLang } from "../../Lang";
import ProjectMedia from "../../ProjectMedia";
import Gallery from "../../Gallery";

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
    <main className="detail" id="top">
      <Link className="back backbtn" href="/#projects">{lang === "ar" ? "→" : "←"} {t.d.back}</Link>
      <h1 className="dtitle">{title}</h1>
      <div className="chips">
        {p.status === "in_progress" && <span className="chip solid">{t.progress}</span>}
        {(p.tags || []).map((x, j) => <span className="chip" dir="auto" key={j}>{x}</span>)}
      </div>
      {!p.gallery && <div className="dhero"><ProjectMedia p={p} index={index} lang={lang} badge={false} still /></div>}

      <section className="dsec"><h2>{t.d.overview}</h2><p>{overview}</p></section>
      {p.gallery && <section className="dsec"><Gallery items={p.gallery} /></section>}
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
        <section className="dsec"><h2>{lang === "ar" ? "نسخ اللعبة" : "The game versions"}</h2>
          <style>{`.cg-flow{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.cg-step{position:relative;overflow:hidden;padding:22px 20px 20px;border-radius:18px;border:1px solid rgba(100,116,139,.25);display:grid;gap:8px;align-content:start;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.cg-step::before{content:"";position:absolute;inset-inline:0;top:0;height:4px;background:linear-gradient(90deg,var(--primary),var(--accent))}
.cg-step:hover{transform:translateY(-3px);border-color:rgba(139,92,246,.55);box-shadow:0 10px 26px rgba(109,40,217,.16)}
.cg-num{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;background:linear-gradient(135deg,var(--primary),var(--accent))}
.cg-card{border-radius:24px;border:1px solid rgba(100,116,139,.25);overflow:hidden;display:grid;transition:box-shadow .25s ease,border-color .25s ease}
.cg-card:hover{border-color:rgba(139,92,246,.5);box-shadow:0 14px 34px rgba(109,40,217,.14)}
.cg-head{padding:22px 32px;background:linear-gradient(135deg,rgba(139,92,246,.20),rgba(109,40,217,.05));border-bottom:1px solid rgba(139,92,246,.25);display:flex;align-items:center;gap:12px}
.cg-head h3{margin:0;font-size:1.35rem}
.cg-dot{width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--accent));flex:none}
.cg-body{padding:28px 32px 32px;display:grid;gap:28px}
.cg-pdf{display:inline-flex;align-items:center;gap:8px;padding:12px 24px;border-radius:999px;background:linear-gradient(135deg,var(--primary),var(--accent));color:#fff;font-weight:600;text-decoration:none;transition:transform .2s ease,box-shadow .2s ease}
.cg-pdf:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(109,40,217,.35)}
@media (max-width:640px){.cg-flow{grid-template-columns:1fr}.cg-head{padding:18px 20px}.cg-body{padding:20px}}
@media (prefers-reduced-motion:reduce){.cg-step,.cg-card,.cg-pdf{transition:none}.cg-step:hover,.cg-pdf:hover{transform:none}}`}</style>
          {p.versionsIntro && <p style={{ lineHeight: 1.9, marginTop: 0 }}>{pick(p.versionsIntro)}</p>}
          {(p.flow || []).length > 0 && (
            <ol className="cg-flow">
              {p.flow.map((st, k) => (
                <li className="cg-step" key={k}>
                  <span className="cg-num">{lang === "ar" ? ["١", "٢", "٣", "٤"][k] : k + 1}</span>
                  <b>{pick(st.title)}</b>
                  <span style={{ fontSize: ".92rem", lineHeight: 1.7, opacity: .85 }}>{pick(st.text)}</span>
                </li>
              ))}
            </ol>
          )}
          <div style={{ display: "grid", gap: "44px", marginTop: "44px" }}>
            {p.versions.map((v, i) => (
              <article className="cg-card" key={i}>
                <div className="cg-head"><span className="cg-dot" /><h3>{pick(v.title)}</h3></div>
                <div className="cg-body">
                  <p style={{ margin: 0, lineHeight: 1.9 }}>{pick(v.text)}</p>
                  {v.conv && (
                    <div style={{ display: "grid", gap: "12px" }}>
                      <video className="dvideo" style={{ aspectRatio: "16/9", maxWidth: "100%" }} src={v.conv.video} poster={v.conv.poster} controls playsInline preload="metadata" />
                      <p style={{ margin: 0, fontSize: ".9rem", opacity: .8 }}>{pick(v.conv.note)}</p>
                    </div>
                  )}
                  {v.pdf && (
                    <div style={{ display: "grid", gap: "12px", justifyItems: "start" }}>
                      <a className="cg-pdf" href={v.pdf} download={v.pdf.split("/").pop()}>{v.pdfLabel ? pick(v.pdfLabel) : "PDF"}</a>
                      {v.pdfNote && <p style={{ margin: 0, fontSize: ".9rem", opacity: .8, lineHeight: 1.7 }}>{pick(v.pdfNote)}</p>}
                    </div>
                  )}
                </div>
              </article>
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
          <ul className="tchips">{(p.tools || []).map((x, j) => <li dir="auto" key={j}>{x}</li>)}</ul>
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
      <div className="dback-end"><Link className="back backbtn" href="/#projects">{lang === "ar" ? "→" : "←"} {t.d.back}</Link></div>
    </main>
  );
}
