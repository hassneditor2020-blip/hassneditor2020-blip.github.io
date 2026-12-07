"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

    const animations = new Map<Element, Animation>();
    let previousScrollY = window.scrollY;
    let scrollingUp = false;
    const trackDirection = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY !== previousScrollY) scrollingUp = currentScrollY < previousScrollY;
      previousScrollY = currentScrollY;
    };
    window.addEventListener("scroll", trackDirection, { passive: true });
    const cardSelector = ".solution-card, .digital-project-card, .process-card, .client-review-card, .featured-reel-card, .trust-stat, .work-card, .service-card, .guide-card, .guides-grid > article, .industries-grid > article";
    const targets = new Set<Element>();

    const collectTargets = () => {
      const candidates = new Set<Element>();
      const sections = document.querySelectorAll("main.site section:not(.hero):not(.project-watch-stage), main.site > .home-work-shortcuts, main.site > .project-detail");
      sections.forEach((section) => {
        Array.from(section.children).forEach((child) => {
          const cards = child.querySelectorAll(cardSelector);
          if (child.matches("script, style, section, .hero") || child.querySelector("section")) return;
          if (cards.length) cards.forEach((card) => candidates.add(card));
          else if (!child.matches("iframe, video") && !child.querySelector("iframe, video")) candidates.add(child);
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
          animations.get(entry.target)?.cancel();
          animations.delete(entry.target);
          return;
        }
        if (initiallyVisible.has(entry.target) || reducedMotion.matches || entry.target.matches(":focus-within")) return;

        animations.get(entry.target)?.cancel();
        const animation = entry.target.animate(
          [
            { opacity: 0.12, translate: scrollingUp ? "0 -18px" : "0 24px" },
            { opacity: 1, translate: "0 0" },
          ],
          {
            id: "hassn-scroll-reveal",
            duration: 700,
            delay: Math.min(sequence++ * 55, 165),
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        );
        animations.set(entry.target, animation);
        animation.onfinish = () => animations.delete(entry.target);
      });
    }, { threshold: 0, rootMargin: "-16px 0px -24px 0px" });

    targets.forEach((target) => observer.observe(target));

    // Portfolio filters and "load more" replace cards without changing the route.
    const mutations = new MutationObserver(() => {
      const candidates = collectTargets();
      targets.forEach((target) => {
        if (!candidates.has(target)) {
          observer.unobserve(target);
          animations.get(target)?.cancel();
          animations.delete(target);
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
    });
    const main = document.querySelector("main.site");
    if (main) mutations.observe(main, { childList: true, subtree: true });

    const finishAll = () => {
      observer.disconnect();
      mutations.disconnect();
      window.removeEventListener("scroll", trackDirection);
      animations.forEach((animation) => animation.cancel());
      animations.clear();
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
