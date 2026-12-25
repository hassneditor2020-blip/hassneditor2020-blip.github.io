import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "معرض أعمال التصوير والمونتاج والموشن جرافيك",
  description: "شاهد فيديوهات مطاعم عجمان وإعلانات عقارية في الشارقة وأفلامًا صناعية. تعرّف على تفاصيل التصوير والمونتاج والموشن جرافيك في كل مشروع.",
  alternates: {
    canonical: "/works",
    languages: { ar: "/works", en: "/en/works", "x-default": "/works" },
  },
  openGraph: {
    title: "معرض أعمال التصوير والمونتاج والموشن جرافيك",
    description: "شاهد فيديوهات مطاعم عجمان وإعلانات عقارية في الشارقة وأفلامًا صناعية. تعرّف على تفاصيل التصوير والمونتاج والموشن جرافيك في كل مشروع.",
    url: "https://hassneditor.com/works",
    images: ["/hassn-editor-showreel-cover.jpg"],
  },
};

export default function WorksLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
