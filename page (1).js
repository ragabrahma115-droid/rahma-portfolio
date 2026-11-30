import { getProjects, getCertificates, hasCv, hasProfilePhoto } from "../lib/projects";
import Site from "./Site";

export const revalidate = 60;

export default async function Home() {
  const [projects, certificates] = await Promise.all([getProjects(), getCertificates()]);
  return <Site projects={projects} certificates={certificates} cv={hasCv()} hasPhoto={hasProfilePhoto()} />;
}
