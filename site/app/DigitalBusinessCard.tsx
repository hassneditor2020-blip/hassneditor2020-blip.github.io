"use client";

import { useState } from "react";
import styles from "./DigitalBusinessCard.module.css";

type IconName = "save" | "whatsapp" | "phone" | "instagram" | "portfolio" | "email" | "share" | "copy";

function CardIcon({ name }: { name: IconName }) {
  const marks = {
    save: <><path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5" /></>,
    whatsapp: <><path d="M20.5 11.6a8.5 8.5 0 0 1-12.7 7.3L3 21l1.9-4.9a8.5 8.5 0 1 1 15.6-4.5Z" /><path d="M8.5 7.5c-.8.8-.2 3.1 1.8 5.1s4.3 2.6 5.1 1.8l.6-1.2-2.3-1.1-.7.8a7.7 7.7 0 0 1-2.7-2.7l.8-.7L10 7.2Z" /></>,
    phone: <path d="m8 3 3 5-2 2a15 15 0 0 0 5 5l2-2 5 3-1 4c-1 3-7-1-11-5S1 5 4 4Z" />,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" /></>,
    portfolio: <><rect x="3" y="6" width="18" height="15" rx="2" /><path d="M8 6V3h8v3m-13 6h18m-11 0v3h4v-3" /></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4" /></>,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V3H3v13h5" /></>,
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{marks[name]}</svg>;
}

export default function DigitalBusinessCard({ language }: { language: "ar" | "en" }) {
  const en = language === "en";
  // The printed NFC destination stays permanent, including when sharing from English.
  const cardUrl = "https://hassneditor.com/contact";
  const [status, setStatus] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const [busy, setBusy] = useState(false);
  const links: { icon: IconName; label: string; href: string; external?: boolean; method?: string }[] = [
    { icon: "whatsapp", label: en ? "WhatsApp" : "واتساب", href: "https://wa.me/971505918238", external: true, method: "whatsapp" },
    { icon: "phone", label: en ? "Call" : "اتصال", href: "tel:+971505918238", method: "phone" },
    { icon: "instagram", label: en ? "Instagram" : "إنستغرام", href: "https://www.instagram.com/hassn.editor/", external: true },
    { icon: "portfolio", label: en ? "Portfolio" : "معرض الأعمال", href: `${en ? "/en" : ""}/works` },
    { icon: "email", label: en ? "Email" : "البريد الإلكتروني", href: "mailto:hassneditor2020@gmail.com", method: "email" },
  ];

  async function copyLink() {
    setManualCopy(false);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cardUrl);
        copied = true;
      }
    } catch { /* A denied clipboard still has the browser's copy fallback. */ }
    if (!copied) {
      const field = document.createElement("textarea");
      const previousFocus = document.activeElement;
      field.value = cardUrl;
      field.readOnly = true;
      field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
      document.body.appendChild(field);
      try {
        field.focus();
        field.select();
        field.setSelectionRange(0, cardUrl.length);
        copied = document.execCommand("copy");
      } catch { copied = false; }
      finally {
        field.remove();
        if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
      }
    }
    setManualCopy(!copied);
    setStatus(copied ? (en ? "Card link copied." : "تم نسخ رابط البطاقة.") : (en ? "Select and copy the link below." : "حدد الرابط أدناه وانسخه يدويًا."));
  }

  async function shareCard() {
    setBusy(true);
    setStatus("");
    setManualCopy(false);
    try {
      if (navigator.share) {
        await navigator.share({ title: "HASSN EDITOR", text: en ? "Save my contact and explore my work." : "احفظ معلومات التواصل وشاهد أعمالي.", url: cardUrl });
        setStatus(en ? "Card shared." : "تمت مشاركة البطاقة.");
      } else await copyLink();
    } catch (error) {
      // Dismissing the native share sheet should neither copy nor show an error.
      if (!(error instanceof DOMException && error.name === "AbortError")) await copyLink();
    } finally { setBusy(false); }
  }

  return <section className={styles.section} aria-labelledby="business-card-title" id="business-card">
    <div className={styles.card}>
      <div className={styles.identity}>
        <img className={styles.logo} src="/hassn-nfc-eye.svg" alt="" width="100" height="36" decoding="async" />
        <div>
          <p className={styles.kicker}>{en ? "DIGITAL BUSINESS CARD" : "بطاقتي المهنية"}</p>
          <h2 id="business-card-title" className={styles.name} dir="ltr" lang="en">HASSN EDITOR</h2>
        </div>
      </div>
      <p className={styles.roles} dir="ltr" lang="en">Video Editor · Motion Designer · Videographer</p>
      {!en && <p className={styles.rolesArabic}>مونتير فيديو · مصمم موشن · مصور فيديو</p>}
      <a className={`${styles.action} ${styles.save}`} href="/Hassn-Editor.vcf" type="text/vcard" aria-describedby="contact-save-help"><CardIcon name="save" />{en ? "Save Contact" : "حفظ جهة الاتصال"}</a>
      <p id="contact-save-help" className={styles.help}>{en ? "Open the contact file, then choose Add / Save." : "افتح ملف جهة الاتصال، ثم اختر إضافة / حفظ."}</p>
      <div className={styles.actions}>
        {links.map((link) => <a className={`${styles.action} ${link.icon === "email" ? styles.email : ""}`} key={link.icon} href={link.href} target={link.external ? "_blank" : undefined} rel={link.external ? "noopener noreferrer" : undefined} data-contact-placement={link.method ? `nfc_${link.method}` : undefined} aria-label={link.icon === "phone" ? `${link.label}: +971505918238` : link.icon === "email" ? `${link.label}: hassneditor2020@gmail.com` : undefined}><CardIcon name={link.icon} />{link.label}</a>)}
      </div>
      <div className={styles.sharing}>
        <button type="button" onClick={shareCard} disabled={busy}><CardIcon name="share" />{en ? "Share card" : "مشاركة البطاقة"}</button>
        <button type="button" onClick={() => { void copyLink(); }}><CardIcon name="copy" />{en ? "Copy link" : "نسخ الرابط"}</button>
      </div>
      <p className={styles.status} role="status" aria-live="polite" aria-atomic="true">{status}</p>
      {manualCopy && <label className={styles.manual}>{en ? "Card link" : "رابط البطاقة"}<input readOnly type="url" value={cardUrl} dir="ltr" onFocus={(event) => event.target.select()} /></label>}
    </div>
    <a className={styles.projectLink} href="#contact-content">{en ? "Have a project? Tell me about it" : "لديك مشروع؟ أخبرني عنه"}<span aria-hidden="true">↓</span></a>
  </section>;
}
