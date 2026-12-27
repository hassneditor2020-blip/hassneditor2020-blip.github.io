"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { trackEvent } from "./analyticsEvents";
import { ArrowIcon, FullscreenIcon } from "./PortfolioIcons";

export type ViewerVideo = {
  videoId?: string;
  source?: string;
  poster?: string;
  title: string;
  language: "ar" | "en";
  format?: "portrait" | "landscape";
  projectHref?: string;
};

type OpenVideo = (video: ViewerVideo, playlist?: ViewerVideo[], origin?: HTMLElement) => void;
const ViewerContext = createContext<{ openVideo: OpenVideo; active: ViewerVideo | null }>({ openVideo: () => {}, active: null });
export const useVideoViewer = () => useContext(ViewerContext);

export default function VideoViewerProvider({ children }: { children: React.ReactNode }) {
  const [playlist, setPlaylist] = useState<ViewerVideo[]>([]);
  const [index, setIndex] = useState(0);
  const active = playlist[index] ?? null;
  const opened = Boolean(active);
  const multiple = playlist.length > 1;
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const savedOverflow = useRef("");
  const close = useCallback(() => {
    dialog.current?.close();
    setPlaylist([]);
    swipe.current = null;
    document.body.style.overflow = savedOverflow.current;
    requestAnimationFrame(() => trigger.current?.isConnected && trigger.current.focus({ preventScroll: true }));
  }, []);
  const openVideo = useCallback<OpenVideo>((video, queue = [], origin) => {
    trigger.current = origin ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    document.querySelectorAll("video").forEach((element) => element.pause());
    const start = queue.findIndex(item => video.videoId ? item.videoId === video.videoId : item.source === video.source);
    setPlaylist(start < 0 ? [video] : queue);
    setIndex(Math.max(start, 0));
  }, []);

  useEffect(() => {
    if (!opened) return;
    savedOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.showModal();
    closeButton.current?.focus({ preventScroll: true });
    const panel = dialog.current?.querySelector<HTMLElement>(".video-viewer-panel");
    if (panel?.animate && trigger.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = trigger.current.getBoundingClientRect();
      const to = panel.getBoundingClientRect();
      const x = from.x + from.width / 2 - to.x - to.width / 2;
      const y = from.y + from.height / 2 - to.y - to.height / 2;
      const scale = Math.min(.94, Math.max(.38, from.width / to.width));
      panel.animate([
        { transform: `translate(${x}px,${y}px) scale(${scale})`, opacity: .2 },
        { transform: "none", opacity: 1 },
      ], { duration: 250, easing: "cubic-bezier(.2,.8,.25,1)" });
    }
    return () => { document.body.style.overflow = savedOverflow.current; };
  }, [opened]);

  const en = active?.language === "en";
  const move = (step: number) => {
    if (!multiple) return;
    const next = (index + step + playlist.length) % playlist.length;
    setIndex(next);
    trackEvent("viewer_video_change", { video_id: playlist[next].videoId || "showreel", direction: step > 0 ? "next" : "previous" });
  };
  const fullscreen = async () => {
    try {
      if (player.current?.requestFullscreen) await player.current.requestFullscreen();
      else player.current?.querySelector<HTMLVideoElement & { webkitEnterFullscreen?: () => void }>("video")?.webkitEnterFullscreen?.();
    } catch {
      // The native controls remain available if the host blocks fullscreen.
    }
  };

  return <ViewerContext.Provider value={{ openVideo, active }}>
    {children}
    <dialog className="video-viewer" ref={dialog} aria-labelledby="video-viewer-title" onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      {active && <div className="video-viewer-panel" dir={en ? "ltr" : "rtl"} lang={active.language}
        onKeyDown={event => {
          if (!multiple || event.altKey || event.ctrlKey || event.metaKey || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
          event.preventDefault();
          move((event.key === "ArrowRight") === en ? 1 : -1);
        }}
        onPointerDown={event => {
          if (!multiple || !event.isPrimary || event.button !== 0 || (event.target as Element).closest("button, a, video, iframe")) return;
          swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerCancel={() => { swipe.current = null; }}
        onPointerUp={event => {
          const start = swipe.current;
          if (!start || start.id !== event.pointerId) return;
          swipe.current = null;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) move((dx < 0) === en ? 1 : -1);
        }}
      >
        <header className="video-viewer-heading"><div><small>HASSN EDITOR / {en ? "NOW PLAYING" : "عرض الفيديو"}</small><h2 id="video-viewer-title" aria-live="polite" aria-atomic="true">{active.title}</h2></div><button ref={closeButton} className="video-viewer-close" type="button" onClick={close} aria-label={en ? "Close video and return to the project" : "إغلاق الفيديو والعودة إلى العمل"}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg><span>{en ? "Close" : "إغلاق"}</span></button></header>
        <div className={`video-viewer-stage ${active.format === "landscape" || active.source ? "is-landscape" : "is-portrait"}`} ref={player}>
          {active.source ? <video key={active.source} controls playsInline autoPlay preload="metadata" poster={active.poster} aria-label={active.title}><source src={active.source} type="video/mp4" /></video> : <iframe key={active.videoId} src={`https://www.youtube-nocookie.com/embed/${active.videoId}?rel=0&autoplay=1&hl=${active.language}`} title={active.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />}
        </div>
        {multiple && <div className="viewer-switcher">
          <button type="button" onClick={() => move(-1)} aria-label={en ? "Previous video" : "الفيديو السابق"}>‹</button>
          <span><bdi dir="ltr">{index + 1} / {playlist.length}</bdi>{en ? "Swipe here" : "اسحب هنا"}</span>
          <button type="button" onClick={() => move(1)} aria-label={en ? "Next video" : "الفيديو التالي"}>›</button>
        </div>}
        <nav className="video-viewer-actions" aria-label={en ? "Video actions" : "خيارات الفيديو"}>
          <button type="button" onClick={fullscreen}><FullscreenIcon />{en ? "Fullscreen" : "ملء الشاشة"}</button>
          {active.videoId && <a href={`https://www.youtube.com/watch?v=${active.videoId}`} target="_blank" rel="noreferrer">YouTube<ArrowIcon /></a>}
          {active.projectHref && <Link prefetch={false} href={active.projectHref} onClick={close}>{en ? "Project details" : "تفاصيل المشروع"}<ArrowIcon /></Link>}
          <a href={`https://wa.me/971505918238?text=${encodeURIComponent(en ? `Hello Hassn, I viewed “${active.title}” and would like to discuss a similar video.` : `مرحبًا حسن، شاهدت «${active.title}» وأرغب في مناقشة فيديو مشابه.`)}`} target="_blank" rel="noreferrer">{en ? "Request a similar video" : "اطلب فيديو مشابهًا"}<ArrowIcon /></a>
        </nav>
      </div>}
    </dialog>
  </ViewerContext.Provider>;
}
