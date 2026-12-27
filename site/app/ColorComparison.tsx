"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowIcon } from "./PortfolioIcons";
import { projectByVideoId, projectPath } from "./projectData";
import { videoCoverSource } from "./videoThumbnails";

// Compare an existing published frame with an extra grade, never a simulated camera original.
const scenes = [
  { id: "cpc5lK4WAgQ", look: "warm", ar: "طعام", en: "Food", labelAr: "دفء الألوان", labelEn: "Warm highlights" },
  { id: "fEfr2kHqQ8o", look: "cool", ar: "صناعة", en: "Industry", labelAr: "تباين بارد", labelEn: "Cool contrast" },
  { id: "nAamGmPPysI", look: "night", ar: "فعاليات", en: "Events", labelAr: "إضاءة المسرح", labelEn: "Stage lights" },
] as const;

export default function ColorComparison({ language }: { language: "ar" | "en" }) {
  const en = language === "en";
  const [index, setIndex] = useState(0);
  const [split, setSplit] = useState(44);
  const frame = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  useEffect(() => {
    if (!frame.current || !window.IntersectionObserver) {
      setNearby(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: "480px 0px" });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  const scene = scenes[index];
  const project = projectByVideoId(scene.id);
  if (!project) return null;
  const src = videoCoverSource(scene.id);
  const name = en ? scene.labelEn : scene.labelAr;
  return (
    <section className="color-suite" aria-labelledby="grade-title">
      <div className="grade-intro">
        <p className="eyebrow" dir="ltr">COLOR GRADING</p>
        <h2 id="grade-title">{en ? "Before & after grading" : "قبل التلوين وبعده"}</h2>
        <p id="grade-instruction">{en
          ? "Drag the slider to compare a published frame with an extra color grade."
          : "اسحب الفاصل لترى أثر معالجة لونية إضافية على لقطة من أعمالي المنشورة."}</p>
        <div className="grade-tabs" role="group" aria-label={en ? "Choose a scene" : "اختر مشهدًا"}>
          {scenes.map((item, i) => (
            <button type="button" key={item.id} onClick={() => { setIndex(i); setSplit(44); }}
              aria-pressed={i === index}>{en ? item.en : item.ar}</button>
          ))}
        </div>
      </div>
      <div ref={frame} className="grade-frame" dir="ltr" data-look={scene.look} style={{ "--split": split + "%" } as CSSProperties}>
        {nearby && <>
          <img src={src} alt={en ? project.titleEn : project.titleAr} width="404" height="720" decoding="async" />
          <div className="grade-overlay" aria-hidden="true">
            <img src={src} alt="" width="404" height="720" decoding="async" />
          </div>
        </>}
        <noscript><img src={src} alt={en ? project.titleEn : project.titleAr} width="404" height="720" loading="lazy" /></noscript>
        <span className="grade-before" hidden={split < 20}>{en ? "Before" : "قبل"}</span>
        <span className="grade-after" hidden={split > 80}>{en ? "After" : "بعد"}</span>
        <div className="grade-line" aria-hidden="true"><b>‹ ›</b></div>
        <input type="range" min="0" max="100" value={split}
          aria-label={en ? "Compare color grades" : "مقارنة الألوان"} aria-describedby="grade-instruction"
          aria-valuetext={en ? `Before ${split}%, after ${100 - split}%` : `قبل ${split}٪، بعد ${100 - split}٪`}
          onChange={(event) => setSplit(event.currentTarget.valueAsNumber)} />
      </div>
      <div className="grade-meta">
        <span aria-live="polite">{name}</span>
        <Link href={projectPath(project, language)} prefetch={false}>{en ? "Watch project" : "شاهد العمل"} <ArrowIcon /></Link>
      </div>
    </section>
  );
}
