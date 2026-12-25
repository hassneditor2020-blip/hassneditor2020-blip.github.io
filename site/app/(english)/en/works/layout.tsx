import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "UAE Video Portfolio | Filming, Editing & Motion | Hassn Editor",
  description: "Watch live music in Ajman, property campaigns in Sharjah and industrial films. See how I used filming, editing and motion graphics in each project.",
  alternates: {
    canonical: "/en/works",
    languages: { ar: "/works", en: "/en/works", "x-default": "/works" },
  },
  openGraph: {
    title: "UAE Video Portfolio | Filming, Editing & Motion | Hassn Editor",
    description: "Watch live music in Ajman, property campaigns in Sharjah and industrial films. See how I used filming, editing and motion graphics in each project.",
    url: "https://hassneditor.com/en/works",
    siteName: "HASSN EDITOR",
    locale: "en_AE",
    type: "website",
    images: [{ url: "/hassn-editor-showreel-cover.jpg", width: 1280, height: 720, alt: "HASSN EDITOR selected video editing and production projects" }],
  },
};

export default function EnglishWorksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
