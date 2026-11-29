"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase, OWNER_EMAIL } from "../../lib/supabase";
import { ThemeToggle } from "../Header";

const BUCKET = "media";

// Shrink a picture in the browser before it is uploaded (phone photos are huge).
async function shrink(file, max) {
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (e) {
    bmp = await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error("bad image"));
      img.src = URL.createObjectURL(file);
    });
  }
  const w = bmp.width || bmp.naturalWidth, h = bmp.height || bmp.naturalHeight;
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), "image/jpeg", 0.85));
}

async function uploadImage(file, max, folder) {
  const blob = await shrink(file, max);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  const { error } = await supabase().storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return supabase().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

const msg = (e) => (e && e.message ? e.message : "حصل خطأ");

function Login({ onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setErr("الإيميل أو كلمة السر غلط. جرّبي تاني.");
    else onDone();
  };
  return (
    <form className="adm-card" onSubmit={submit}>
      <h1 className="adm-h1">تسجيل الدخول</h1>
      <label className="adm-label" htmlFor="adm-email">الإيميل</label>
      <input id="adm-email" className="adm-input" type="email" dir="ltr" autoComplete="username" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="adm-label" htmlFor="adm-pass">كلمة السر</label>
      <input id="adm-pass" className="adm-input" type="password" dir="ltr" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      {err && <p className="adm-err" role="alert">{err}</p>}
      <button className="adm-btn primary" type="submit" disabled={busy}>{busy ? "جاري الدخول..." : "دخول"}</button>
    </form>
  );
}

function PhotoPanel() {
  const [url, setUrl] = useState(null);
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  const load = useCallback(async () => {
    const { data } = await supabase().from("profile").select("photo_url").eq("id", 1).maybeSingle();
    setUrl(data ? data.photo_url : null);
  }, []);
  useEffect(() => { load(); }, [load]);
  const save = async (photo_url) => {
    const { error } = await supabase().from("profile").upsert({ id: 1, photo_url, updated_at: new Date().toISOString() });
    if (error) throw error;
    setUrl(photo_url);
  };
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true); setState("جاري رفع الصورة...");
    try { await save(await uploadImage(f, 800, "profile")); setState("تم حفظ الصورة. ظهرت في أعلى الموقع."); }
    catch (er) { setState("ما اتحفظتش: " + msg(er)); }
    setBusy(false);
  };
  const remove = async () => {
    setBusy(true); setState("");
    try { await save(null); setState("تم الرجوع لحروف RR."); }
    catch (er) { setState("ما اتحفظتش: " + msg(er)); }
    setBusy(false);
  };
  return (
    <section className="adm-card">
      <h2 className="adm-h2">صورتي</h2>
      <p className="adm-note">بتظهر كدايرة صغيرة في أعلى الموقع بدل حروف RR.</p>
      <div className="adm-photo">
        {url ? <img className="avatar" src={url} alt="" width="72" height="72" style={{ width: 72, height: 72 }} /> : <div className="adm-rr" aria-hidden="true">RR</div>}
        <span>{url ? "الصورة الحالية" : "مفيش صورة، الموقع بيعرض RR"}</span>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      <button className="adm-btn primary" type="button" disabled={busy} onClick={() => input.current && input.current.click()}>اختاري صورة من المعرض أو الكاميرا</button>
      {url && <button className="adm-btn" type="button" disabled={busy} onClick={remove}>شيل الصورة وارجع لـ RR</button>}
      {state && <p className="adm-state" role="status">{state}</p>}
    </section>
  );
}

const EMPTY = { id: null, title_en: "", title_ar: "", desc_en: "", desc_ar: "", cover_url: "", link_url: "", sort_order: 0, published: true };

function ProjectForm({ initial, onCancel, onSaved }) {
  const [f, setF] = useState({ ...EMPTY, ...initial });
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState("");
  const file = useRef(null);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));
  const cover = async (e) => {
    const x = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!x) return;
    setBusy(true); setState("جاري رفع الصورة...");
    try { const u = await uploadImage(x, 1600, "projects"); setF((o) => ({ ...o, cover_url: u })); setState("اترفعت الصورة. اضغطي حفظ."); }
    catch (er) { setState("الصورة ما اترفعتش: " + msg(er)); }
    setBusy(false);
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!f.title_en.trim()) { setState("اكتبي العنوان بالإنجليزي."); return; }
    setBusy(true); setState("جاري الحفظ...");
    const row = {
      title_en: f.title_en.trim(), title_ar: f.title_ar.trim() || null,
      desc_en: f.desc_en.trim() || null, desc_ar: f.desc_ar.trim() || null,
      cover_url: f.cover_url || null, link_url: f.link_url.trim() || null,
      sort_order: parseInt(f.sort_order, 10) || 0, published: !!f.published,
    };
    const q = f.id ? supabase().from("projects").update(row).eq("id", f.id) : supabase().from("projects").insert(row);
    const { error } = await q;
    setBusy(false);
    if (error) setState("ما اتحفظش: " + msg(error));
    else onSaved();
  };
  return (
    <form className="adm-card" onSubmit={submit}>
      <h2 className="adm-h2">{f.id ? "تعديل مشروع" : "مشروع جديد"}</h2>
      <label className="adm-label" htmlFor="p-te">العنوان بالإنجليزي</label>
      <input id="p-te" className="adm-input" dir="ltr" value={f.title_en} onChange={set("title_en")} required />
      <label className="adm-label" htmlFor="p-ta">العنوان بالعربي</label>
      <input id="p-ta" className="adm-input" value={f.title_ar || ""} onChange={set("title_ar")} />
      <label className="adm-label" htmlFor="p-de">الوصف بالإنجليزي</label>
      <textarea id="p-de" className="adm-input" dir="ltr" rows={4} value={f.desc_en || ""} onChange={set("desc_en")} />
      <label className="adm-label" htmlFor="p-da">الوصف بالعربي</label>
      <textarea id="p-da" className="adm-input" rows={4} value={f.desc_ar || ""} onChange={set("desc_ar")} />
      <span className="adm-label">صورة الغلاف</span>
      {f.cover_url && <img className="adm-cover" src={f.cover_url} alt="" />}
      <input ref={file} type="file" accept="image/*" hidden onChange={cover} />
      <button className="adm-btn" type="button" disabled={busy} onClick={() => file.current && file.current.click()}>{f.cover_url ? "غيّري الصورة" : "اختاري صورة"}</button>
      {f.cover_url && <button className="adm-btn" type="button" disabled={busy} onClick={() => setF((o) => ({ ...o, cover_url: "" }))}>شيل الصورة</button>}
      <label className="adm-label" htmlFor="p-l">رابط المشروع (اختياري)</label>
      <input id="p-l" className="adm-input" type="url" dir="ltr" inputMode="url" placeholder="https://" value={f.link_url || ""} onChange={set("link_url")} />
      <label className="adm-label" htmlFor="p-o">الترتيب (الرقم الأصغر أولاً)</label>
      <input id="p-o" className="adm-input" type="number" inputMode="numeric" dir="ltr" value={f.sort_order} onChange={set("sort_order")} />
      <label className="adm-check"><input type="checkbox" checked={!!f.published} onChange={(e) => setF((o) => ({ ...o, published: e.target.checked }))} /><span>ظاهر في الموقع</span></label>
      {state && <p className="adm-state" role="status">{state}</p>}
      <button className="adm-btn primary" type="submit" disabled={busy}>حفظ</button>
      <button className="adm-btn" type="button" disabled={busy} onClick={onCancel}>إلغاء</button>
    </form>
  );
}

function Projects() {
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await supabase().from("projects").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (error) setErr(msg(error)); else { setErr(""); setRows(data); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const del = async (id) => {
    const { error } = await supabase().from("projects").delete().eq("id", id);
    setConfirm(null);
    if (error) setErr(msg(error)); else load();
  };
  if (editing) return <ProjectForm initial={editing} onCancel={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />;
  return (
    <section className="adm-card">
      <h2 className="adm-h2">المشاريع</h2>
      <p className="adm-note">دي المشاريع اللي بتتضاف بعد المشاريع الأساسية في الموقع.</p>
      <button className="adm-btn primary" type="button" onClick={() => setEditing({ ...EMPTY, sort_order: (rows || []).length + 1 })}>+ مشروع جديد</button>
      {err && <p className="adm-err" role="alert">{err}</p>}
      {rows && rows.length === 0 && <p className="adm-note">لسه مفيش مشاريع.</p>}
      <ul className="adm-list">
        {(rows || []).map((r) => (
          <li key={r.id} className="adm-item">
            <div className="adm-item-top">
              {r.cover_url ? <img className="adm-thumb" src={r.cover_url} alt="" /> : <div className="adm-thumb empty" aria-hidden="true" />}
              <div>
                <strong dir="auto">{r.title_ar || r.title_en}</strong>
                <span className="adm-meta">{r.published ? "ظاهر" : "مخفي"} · ترتيب {r.sort_order}</span>
              </div>
            </div>
            {confirm === r.id ? (
              <div className="adm-row">
                <button className="adm-btn danger" type="button" onClick={() => del(r.id)}>أكيد، احذفي</button>
                <button className="adm-btn" type="button" onClick={() => setConfirm(null)}>لا</button>
              </div>
            ) : (
              <div className="adm-row">
                <button className="adm-btn" type="button" onClick={() => setEditing(r)}>تعديل</button>
                <button className="adm-btn danger-o" type="button" onClick={() => setConfirm(r.id)}>حذف</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    const sb = supabase();
    sb.auth.getSession().then(({ data }) => setUser(data.session ? data.session.user : null));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setUser(s ? s.user : null));
    return () => sub.subscription.unsubscribe();
  }, []);
  const out = () => supabase().auth.signOut();
  const wrong = user && (user.email || "").toLowerCase() !== OWNER_EMAIL;
  return (
    <div className="adm" dir="rtl" lang="ar">
      <div className="adm-wrap">
        <div className="adm-bar"><ThemeToggle lang="ar" /></div>
        {user === undefined && <p className="adm-note">...</p>}
        {user === null && <Login onDone={() => {}} />}
        {wrong && (
          <div className="adm-card">
            <p className="adm-err">الحساب ده مش مسموح له يدخل هنا.</p>
            <button className="adm-btn" type="button" onClick={out}>تسجيل خروج</button>
          </div>
        )}
        {user && !wrong && (
          <>
            <div className="adm-top">
              <h1 className="adm-h1">لوحة التحكم</h1>
              <button className="adm-btn small" type="button" onClick={out}>خروج</button>
            </div>
            <PhotoPanel />
            <Projects />
            <a className="adm-btn" href="/" style={{ textAlign: "center" }}>شوفي الموقع</a>
          </>
        )}
      </div>
    </div>
  );
}
