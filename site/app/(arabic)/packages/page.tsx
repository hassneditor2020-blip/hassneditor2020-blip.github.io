import type { Metadata } from "next";
import PackagesPage from "../../PackagesPage";

const packagesTitle = "باقات المونتاج وإنتاج الفيديو";
const packagesDescription = "باقات مرنة للمونتاج وإنتاج الفيديو حسب تفاصيل مشروعك. السعر بعد التواصل مع حسن إيديتور.";
const packagesImage = { url: "/hassn-editor-showreel-cover.jpg", width: 1280, height: 720, alt: "حسن إيديتور - مونتاج وإنتاج فيديو" };

export const metadata: Metadata = { title: packagesTitle, description: packagesDescription, alternates: { canonical: "/packages", languages: { ar: "/packages", en: "/en/packages", "x-default": "/packages" } }, openGraph: { title: packagesTitle, description: packagesDescription, url: "https://hassneditor.com/packages", siteName: "HASSN EDITOR", locale: "ar_AE", type: "website", images: [packagesImage] }, twitter: { card: "summary_large_image", title: packagesTitle, description: packagesDescription, images: [packagesImage.url] } };
export default function Page() { return <PackagesPage language="ar" />; }
