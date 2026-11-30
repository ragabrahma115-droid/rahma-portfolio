import { notFound } from "next/navigation";
import { getProjects } from "../../../lib/projects";
import Detail from "./Detail";

export const revalidate = 60;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.filter((p) => p.slug).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  const title = p.title;
  const description = `${p.description} | ${p.description_ar || ""}`.replace(/ \| $/, "");
  const url = "/projects/" + slug;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title: `${title} | Rahma Ragab`, description, url, images: [{ url: "/og.png", width: 1200, height: 630, alt: "Rahma Ragab, UI/UX Designer" }] },
    twitter: { card: "summary_large_image", title: `${title} | Rahma Ragab`, description, images: ["/og.png"] },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  return <Detail p={projects[index]} index={index} />;
}
