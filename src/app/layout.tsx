import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingKernel from "@/components/layout/FloatingKernel";
import BackToTop from "@/components/layout/BackToTop";
import CommandPalette, { type PaletteItem } from "@/components/layout/CommandPalette";
import { profile } from "@/data/profile";
import { getContent } from "@/lib/content";
import type { SiteContent } from "@/types";

const description =
  "Jayesh Khandelwal is a computer science undergraduate at VIT Pune who builds full-stack products, backend systems and AI applications.";

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: "Jayesh Khandelwal | Software Engineering, Backend, AI", template: "%s | Jayesh Khandelwal" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: profile.siteUrl,
    siteName: "jayeshk.dev",
    title: "Jayesh Khandelwal",
    description,
  },
  twitter: { card: "summary", title: "Jayesh Khandelwal", description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#101010" },
  ],
};

const themeInit = `(function(){try{var t=localStorage.getItem('theme');if(!t){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){}})();`;

const personJsonLd = ({ profile, socialLinks }: SiteContent) => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: profile.siteUrl,
  email: `mailto:${profile.email}`,
  jobTitle: "Computer Science undergraduate",
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.education.institution },
  sameAs: socialLinks.filter((l) => l.url && l.id !== "email").map((l) => l.url),
});

function paletteItems({ projects, profile, socialLinks }: SiteContent): PaletteItem[] {
  const pages: [string, string][] = [
    ["Home", "/"],
    ["About", "/about"],
    ["Projects", "/projects"],
    ["Experience", "/experience"],
    ["Activity", "/activity"],
    ["Now", "/now"],
    ["Blog", "/blog"],
    ["Contact", "/contact"],
    ["Resume", "/resume"],
    ["Guestbook", "/guestbook"],
  ];
  const items: PaletteItem[] = [
    { id: "kernel", label: "Open KERNEL assistant", group: "KERNEL", href: "/ask" },
    ...pages.map(([label, href]): PaletteItem => ({ id: `page-${href}`, label, group: "Pages", href })),
    ...projects.map((p): PaletteItem => ({ id: `project-${p.slug}`, label: p.name, group: "Projects", href: `/projects/${p.slug}` })),
    { id: "resume-file", label: "Download resume (PDF)", group: "Links", href: profile.resumePath, external: true },
  ];
  for (const l of socialLinks) {
    if (l.url && l.id !== "email") items.push({ id: `link-${l.id}`, label: `Visit ${l.label}`, group: "Links", href: l.url, external: true });
  }
  return items;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* App Router layouts apply to every page, so the pages/_document font warning does not apply. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Doto:wght@400;700;900&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(content)) }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <FloatingKernel />
        <BackToTop />
        <CommandPalette items={paletteItems(content)} />
        {plausible && <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
