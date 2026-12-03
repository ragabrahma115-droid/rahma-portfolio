import { El_Messiri, Readex_Pro } from "next/font/google";
import "./globals.css";
import { LangProvider } from "./Lang";
import Header, { Footer } from "./Header";
import { getCertificates } from "../lib/projects";
import { getRemote } from "../lib/remote";
import { DataProvider } from "./Data";

// Self-hosted by next/font at build time (no request to Google at runtime).
// Headings: El Messiri 700. Body: Readex Pro (500 is set in globals.css). Latin and Arabic subsets.
const head = El_Messiri({ subsets: ["latin", "arabic"], display: "swap", variable: "--font-head" });
const bodyFont = Readex_Pro({ subsets: ["latin", "arabic"], display: "swap", variable: "--font-body" });

const base =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "http://localhost:3000");

const desc = "UI/UX designer and front-end learner, student at Borg El Arab Technological University, part of the Wasla Tech team. | مصممة واجهات وتجربة مستخدم، طالبة تكنولوجيا معلومات.";
const og = [{ url: "/og.png", width: 1200, height: 630, alt: "Rahma Ragab, UI/UX Designer" }];

export const metadata = {
  metadataBase: new URL(base),
  title: { default: "Rahma Ragab | UI/UX Designer", template: "%s | Rahma Ragab" },
  description: desc,
  openGraph: { type: "website", siteName: "Rahma Ragab", title: "Rahma Ragab | UI/UX Designer", description: desc, images: og },
  twitter: { card: "summary_large_image", title: "Rahma Ragab | UI/UX Designer", description: desc, images: ["/og.png"] },
  // app/manifest.webmanifest is picked up by Next.js and linked automatically.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#0B1120" }] };

const personLd = JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: "Rahma Ragab", alternateName: "رحمة رجب", jobTitle: "UI/UX Designer and Web Developer", url: base, sameAs: ["https://github.com/ragabrahma115-droid", "https://www.linkedin.com/in/rahma-ragab-ab0011426"] });

// Runs before first paint: saved choice, else the system preference.
const themeScript = `try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}`;

export default async function RootLayout({ children }) {
  const certs = await getCertificates();
  const remote = await getRemote({ next: { revalidate: 60 } });
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personLd }} /></head>
      <body className={`${head.variable} ${bodyFont.variable}`}>
        <noscript><style>{".reveal{opacity:1!important;transform:none!important}"}</style></noscript>
        <LangProvider>
          <DataProvider initial={remote}>
            <Header hasCerts={certs.length > 0} />
            {children}
            <Footer />
          </DataProvider>
        </LangProvider>
      </body>
    </html>
  );
}
