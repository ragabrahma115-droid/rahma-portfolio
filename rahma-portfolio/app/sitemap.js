import { getProjects } from "../lib/projects";

const base =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "http://localhost:3000");

export default async function sitemap() {
  const projects = await getProjects();
  return [{ url: base + "/" }, ...projects.filter((p) => p.slug).map((p) => ({ url: base + "/projects/" + p.slug }))];
}
