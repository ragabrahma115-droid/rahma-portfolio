import { SUPABASE_URL, SUPABASE_KEY } from "./supabase";

async function rest(path, init) {
  const res = await fetch(SUPABASE_URL + "/rest/v1/" + path, { headers: { apikey: SUPABASE_KEY }, ...init });
  if (!res.ok) throw new Error("supabase " + res.status);
  return res.json();
}

// Public read of the profile row and published projects. Never throws: on any failure or empty
// result the site shows its built-in content (see getProjects in lib/projects.js).
export async function getRemote(init) {
  const out = { profile: null, projects: [] };
  try {
    const rows = await rest("profile?select=photo_url,headline_en,headline_ar&id=eq.1", init);
    if (Array.isArray(rows) && rows[0]) out.profile = rows[0];
  } catch (e) {}
  try {
    const rows = await rest("projects?select=id,title_en,title_ar,desc_en,desc_ar,cover_url,link_url,sort_order&published=eq.true&order=sort_order.asc,created_at.asc", init);
    if (Array.isArray(rows)) out.projects = rows;
  } catch (e) {}
  return out;
}

// A database row in the same shape as a built-in project. Database projects have no detail page.
export function fromRow(r) {
  return {
    id: "db-" + r.id, slug: null, db: true,
    title: r.title_en, title_ar: r.title_ar || null,
    description: r.desc_en || "", description_ar: r.desc_ar || null,
    tags: [], status: "done", image_url: r.cover_url || null, link_url: r.link_url || null,
  };
}
