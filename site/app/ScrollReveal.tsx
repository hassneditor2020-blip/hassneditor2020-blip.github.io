"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

    const mobile = window.matchMedia("(max-width: 900px), (hover: none) and (pointer: coarse)").matches;
    const animations = new Map<Element, Animation>();
    const lastStarted = new Map<Element, number>();
    const cardSelector = ".solution-card, .digital-project-card, .process-card, .client-review-card, .featured-reel-card, .trust-stat, .work-card, .service-card, .guide-card, .guides-grid > article, .industries-grid > article";
    const targets = new Set<Element>();

    const collectTargets = () => {
      const candidates = new Set<Element>();
      const addTarget = (element: Element) => {
        // Keep video players and raster previews out of animated/composited groups.
        if (element.matches(".featured-reel-card, .work-card")) {
          const copy = element.querySelector(".featured-reel-copy, .work-info");
          if (copy) candidates.add(copy);
          return;
        }
        if (element.matches("video, iframe, img, picture") || element.querySelector("video, iframe, img, picture")) {
          const copy = element.querySelector(".featured-reel-copy, .work-info, .related-project-copy");
          if (copy) candidates.add(copy);
          return;
        }
        candidates.add(element);
      };
      const sections = document.querySelectorAll("main.site section:not(.hero):not(.project-watch-stage), main.site > .home-work-shortcuts, main.site > .project-detail");
      sections.forEach((section) => {
        if (mobile) {
          // Animate small text surfaces only; cards, images and players stay still.
          section.querySelectorAll("h2").forEach((heading) => candidates.add(heading));
          return;
        }
        Array.from(section.children).forEach((child) => {
          const cards = child.querySelectorAll(cardSelector);
          if (child.matches("script, style, section, .hero") || child.querySelector("section")) return;
          if (cards.length) cards.forEach(addTarget);
          else addTarget(child);
        });
      });
      return candidates;
    };

    // Keep the initial viewport readable and reveal items on subsequent entries.
    const initiallyVisible = new Set<Element>();
    collectTargets().forEach((target) => {
      targets.add(target);
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) initiallyVisible.add(target);
    });
    const observer = new IntersectionObserver((entries) => {
      let sequence = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          initiallyVisible.delete(entry.target);
          return;
        }
        // A touch device reveals each element once per page visit. Revisiting it
        // never starts another animation while the user is scrolling past.
        if (mobile) observer.unobserve(entry.target);
        const now = performance.now();
        if (initiallyVisible.has(entry.target) || reducedMotion.matches || entry.target.matches(":focus-within") || animations.has(entry.target) || animations.size >= (mobile ? 2 : 8) || now - (lastStarted.get(entry.target) ?? -Infinity) < 750) return;

        // Touch headings are already unobserved, so the tiny rise cannot retrigger.
        const animation = entry.target.animate(
          mobile
            ? [{ opacity: 0.35, translate: "0 6px" }, { opacity: 1, translate: "0 0" }]
            : [{ opacity: 0.4 }, { opacity: 1 }],
          {
            id: "hassn-scroll-reveal",
            duration: mobile ? 420 : 480,
            delay: mobile ? 0 : Math.min(sequence++ * 35, 90),
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        );
        lastStarted.set(entry.target, now);
        animations.set(entry.target, animation);
        animation.onfinish = () => animations.delete(entry.target);
      });
    }, { threshold: mobile ? 0.15 : 0, rootMargin: mobile ? "0px 0px -24px 0px" : "48px 0px 48px 0px" });

    targets.forEach((target) => observer.observe(target));

    // Portfolio filters and "load more" replace cards without changing the route.
    const refreshTargets = () => {
      const candidates = collectTargets();
      targets.forEach((target) => {
        if (!candidates.has(target)) {
          observer.unobserve(target);
          animations.get(target)?.cancel();
          animations.delete(target);
          lastStarted.delete(target);
          initiallyVisible.delete(target);
          targets.delete(target);
        }
      });
      candidates.forEach((target) => {
        if (!targets.has(target)) {
          targets.add(target);
          observer.observe(target);
        }
      });
    };
    let refreshFrame = 0;
    const mutations = new MutationObserver((records) => {
      if (refreshFrame || !records.some((record) => [...record.addedNodes, ...record.removedNodes].some((node) => node.nodeType === Node.ELEMENT_NODE))) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        refreshTargets();
      });
    });
    const main = document.querySelector("main.site");
    if (main) mutations.observe(main, { childList: true, subtree: true });

    const finishAll = () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(refreshFrame);
      animations.forEach((animation) => animation.cancel());
      animations.clear();
      lastStarted.clear();
    };
    const revealFocused = (event: FocusEvent) => {
      animations.forEach((animation, target) => {
        if (event.target instanceof Node && target.contains(event.target)) {
          animation.cancel();
          animations.delete(target);
        }
      });
    };
    const handleMotionChange = () => { if (reducedMotion.matches) finishAll(); };
    reducedMotion.addEventListener("change", handleMotionChange);
    document.addEventListener("focusin", revealFocused);
    window.addEventListener("beforeprint", finishAll);

    return () => {
      finishAll();
      reducedMotion.removeEventListener("change", handleMotionChange);
      document.removeEventListener("focusin", revealFocused);
      window.removeEventListener("beforeprint", finishAll);
    };
  }, [pathname]);

  return null;
}
