import { ui } from "../lib/site";

export default function ProjectMedia({ p, index, lang, badge = true, still = false }) {
  const t = ui[lang];
  if (p.video_url && !(still && p.image_url)) return <video className="pvideo" poster={p.image_url || undefined} src={p.video_url} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />;
  return (
    <div className={"tile" + (p.image_url ? " has-img" : "")} style={p.video_url ? { background: "#000" } : undefined} aria-hidden="true">
      {p.image_url && <img src={p.image_url} alt="" loading="lazy" className={p.fit === "contain" ? "contain" : undefined} style={p.video_url ? { background: "#000" } : undefined} />}
      {!p.image_url && <span className="tile-t">{(p.tags || [])[0]}</span>}
      {badge && p.status === "in_progress" && <span className="badge">{t.progress}</span>}
    </div>
  );
}
