import type { Metadata } from "next";
import PackagesPage from "../../../PackagesPage";

const packagesTitle = "Video Editing & Production Packages";
const packagesDescription = "Video editing and production packages tailored to your brief. Pricing after consultation with Hassn Editor.";
const packagesImage = { url: "/hassn-editor-showreel-cover.jpg", width: 1280, height: 720, alt: "HASSN EDITOR video editing and production" };

export const metadata: Metadata = { title: packagesTitle, description: packagesDescription, alternates: { canonical: "/en/packages", languages: { ar: "/packages", en: "/en/packages", "x-default": "/packages" } }, openGraph: { title: packagesTitle, description: packagesDescription, url: "https://hassneditor.com/en/packages", siteName: "HASSN EDITOR", locale: "en_AE", type: "website", images: [packagesImage] }, twitter: { card: "summary_large_image", title: packagesTitle, description: packagesDescription, images: [packagesImage.url] } };
export default function Page() { return <PackagesPage language="en" />; }
