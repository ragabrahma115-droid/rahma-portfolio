import fs from "node:fs";
import path from "node:path";
import { placeholderProjects, placeholderCertificates } from "./site";

// Built-in projects. They carry the detail pages and always come first;
// projects from Supabase are appended after them (see app/Data.js).
export async function getProjects() {
  return placeholderProjects;
}

export async function getCertificates() {
  return placeholderCertificates;
}

// The CV button is rendered only when public/cv.pdf exists.
export function hasCv() {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", "cv.pdf"));
  } catch {
    return false;
  }
}

// The About portrait shows public/profile.jpg when the file exists.
export function hasProfilePhoto() {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", "profile.jpg"));
  } catch {
    return false;
  }
}
