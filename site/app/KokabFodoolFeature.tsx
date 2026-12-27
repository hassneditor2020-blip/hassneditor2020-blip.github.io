import Link from "next/link";
import { kokabFodoolLinks } from "./kokabFodoolData";
import { ArrowIcon } from "./PortfolioIcons";

export default function KokabFodoolFeature({ language, showService = false }: { language: "ar" | "en"; showService?: boolean }) {
  const en = language === "en";
  const prefix = en ? "/en" : "";
  const projectUrl = `${prefix}/kokab-fodool`;
  const cover = <Link prefetch={false} className="kokab-feature-image" href={projectUrl} tabIndex={-1} aria-hidden="true"><img src="/kokab-fodool/eD2G0v9IdJc-640.webp" srcSet="/kokab-fodool/eD2G0v9IdJc-320.webp 320w, /kokab-fodool/eD2G0v9IdJc-640.webp 640w, /kokab-fodool/eD2G0v9IdJc-1280.webp 1280w" sizes="(max-width: 700px) 100px, 160px" width="1280" height="720" alt="" loading="lazy" decoding="async" /></Link>;

  if (showService) {
    const inquiry = en
      ? "Hello Hassn, I saw Kokab Fodool and would like a quote for an animated video with original characters."
      : "مرحبًا حسن، شاهدت كوكب فضول وأرغب بعرض سعر لإنتاج فيديو كرتوني بشخصيات خاصة بمشروعي.";
    return (
      <section className="kokab-feature cartoon-service" aria-labelledby="cartoon-service-title" data-contact-service="ai-cartoon-characters" data-contact-project="kokab-fodool">
        <div className="cartoon-offer">
          <h2 id="cartoon-service-title">{en ? "AI cartoon video production" : "إنتاج فيديوهات كرتونية بالذكاء الاصطناعي"}</h2>
          <p>{en
            ? "I turn your idea into a video or series, from character design and dialogue to animation, editing and sound."
            : "أحوّل فكرتك إلى فيديو أو سلسلة جاهزة للنشر. أصمّم شخصيات خاصة بمشروعك، وأكتب الحوار وأحرّك المشاهد وأتولى المونتاج والصوت."}</p>
        </div>
        {cover}
        <div className="cartoon-example">
          <h3>{en ? "Kokab Fodool" : "كوكب فضول"}</h3>
          <p>{en
            ? "My educational project for children. Four cartoon series, including “What If?”, teach Arabic letters and explore science."
            : "مشروعي التعليمي للأطفال. يتعلّم الصغار الحروف ويكتشفون العلوم في أربع سلاسل كرتونية، منها «ماذا لو؟»."}</p>
          <Link prefetch={false} href={projectUrl}>{en ? "Watch episodes" : "شاهد الحلقات"}<ArrowIcon /></Link>
        </div>
        <div className="cartoon-actions">
          <a className="primary-button" href={`https://wa.me/971505918238?text=${encodeURIComponent(inquiry)}`} target="_blank" rel="noopener noreferrer" data-contact-placement="cartoon_quote">
            {en ? "Get a video quote" : "اطلب فيديو مشابهًا"}<ArrowIcon />
          </a>
          <Link prefetch={false} href={`${prefix}/services/ai-cartoon-characters`}>{en ? "Service details" : "تفاصيل الخدمة"}<ArrowIcon /></Link>
        </div>
      </section>
    );
  }

  return <section className="kokab-feature" aria-label={en ? "Kokab Fodool educational AI project" : "مشروع كوكب فضول التعليمي بالذكاء الاصطناعي"}>
    {cover}
    <div><p className="eyebrow">AI / EDUCATIONAL SERIES</p><h2>{en ? "Kokab Fodool" : "كوكب فضول"}</h2><p>{en ? "An educational world brought to life through AI direction, recurring characters, Arabic dialogue and editing. Explore four series and the work behind them." : "عالم تعليمي يجمع إخراج مشاهد الذكاء الاصطناعي، والشخصيات المتكررة، والحوار العربي والمونتاج. اكتشف أربع سلاسل ودوري في إنتاجها."}</p><Link prefetch={false} className="text-link" href={`${en ? "/en" : ""}/kokab-fodool`}>{en ? "Explore the project and videos" : "استكشف المشروع والفيديوهات"} <span aria-hidden="true"><ArrowIcon /></span></Link><a className="text-link kokab-website-link" href={kokabFodoolLinks.website} target="_blank" rel="noopener noreferrer">{en ? "Visit the educational website" : "زيارة الموقع التعليمي"} <span aria-hidden="true"><ArrowIcon /></span></a></div>
    <span className="kokab-feature-count" aria-hidden="true">04<small>{en ? "SERIES" : "سلاسل"}</small></span>
  </section>;
}
