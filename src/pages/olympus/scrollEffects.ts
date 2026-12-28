import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionPrefs } from "../../lib/motion";
import { remeasureScroll } from "../../lib/scroll";

// GSAP is only used here, so it only loads with this page.
gsap.registerPlugin(ScrollTrigger);
// Lenis already smooths the scroll; GSAP's own catch-up after a slow frame would drift from it.
gsap.ticker.lagSmoothing(0);

/** Draws every [data-rule] in from the left on scroll, once. Window scroller only. */
export function useRuleDraw(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const { reduced } = useMotionPrefs();
  useEffect(() => {
    if (!enabled || reduced) return;
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((rule) => {
        gsap.fromTo(rule, { scaleX: 0 }, {
          scaleX: 1, duration: 0.8, ease: "power3.out",
          scrollTrigger: { trigger: rule, start: "top 92%", once: true },
        });
      });
    }, el);
    return () => ctx.revert();
  }, [rootRef, enabled, reduced]);
}

/**
 * Scroll choreography (window scroller only):
 *  - [data-drift="N"]    vertical parallax, N px each way, scrubbed
 *  - [data-drift-x="N"]  horizontal drift in xPercent, scrubbed (bg words)
 *  - [data-wipe]         clip-path wipe reveal, once
 *  - [data-hero-drift]   hero content recedes and fades as it scrolls out
 */
export function useScrollFx(rootRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  const { reduced } = useMotionPrefs();
  useEffect(() => {
    if (!enabled || reduced) return;
    const el = rootRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((node) => {
        const amount = parseFloat(node.dataset.drift || "60");
        gsap.fromTo(node, { y: amount }, {
          y: -amount, ease: "none",
          scrollTrigger: { trigger: node.parentElement ?? node, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-drift-x]").forEach((node) => {
        const amount = parseFloat(node.dataset.driftX || "12");
        gsap.fromTo(node, { xPercent: amount }, {
          xPercent: -amount, ease: "none",
          scrollTrigger: { trigger: node.parentElement ?? node, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-wipe]").forEach((node) => {
        gsap.fromTo(node, { clipPath: "inset(0% 100% 0% 0%)" }, {
          clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut",
          scrollTrigger: { trigger: node, start: "top 80%", once: true },
        });
      });
      const hero = el.querySelector<HTMLElement>("[data-hero-drift]");
      if (hero) {
        gsap.to(hero, {
          yPercent: -10, opacity: 0.35, ease: "none",
          scrollTrigger: { trigger: hero.closest("section"), start: "top top", end: "bottom top", scrub: true },
        });
      }
    }, el);
    return () => ctx.revert();
  }, [rootRef, enabled, reduced]);
}

/**
 * Pin-and-reveal for the featured player section: pins the section for one
 * viewport of scroll and reveals its content across that pinned range,
 * instead of a plain scroll-into-view fade — the "sticky intro" pattern.
 */
export function useFeaturedPin(
  pinnedRef: RefObject<HTMLElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
  enabled: boolean
) {
  const { reduced } = useMotionPrefs();
  useEffect(() => {
    if (!enabled || reduced) return;
    const pinnedSection = pinnedRef.current;
    const section = sectionRef.current;
    if (!pinnedSection || !section) return;

    const kicker = section.querySelector<HTMLElement>("[data-feat-kicker]");
    const numeral = section.querySelector<HTMLElement>("[data-feat-numeral]");
    const name = section.querySelector<HTMLElement>("[data-feat-name]");
    const portrait = section.querySelector<HTMLElement>("[data-feat-portrait]");
    const stats = section.querySelector<HTMLElement>("[data-feat-stats]");
    if (!kicker || !numeral || !name || !portrait || !stats) return;

    const ctx = gsap.context(() => {
      // 1. Freeze/pin the preceding intro section ONLY while the card section is sliding up over it
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "top top",
        pin: pinnedSection,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });

      gsap.set(kicker, { opacity: 0, y: 20 });
      gsap.set(numeral, { opacity: 0, y: 80 });
      gsap.set(name, { opacity: 0, y: 24 });
      gsap.set(portrait, { clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(stats, { opacity: 0, y: 24 });

      // 2. Extra-rounded dynamic corner flattening (3.5rem / 56px -> 0rem) as card approaches top: 0
      gsap.fromTo(
        section,
        { borderTopLeftRadius: "3.5rem", borderTopRightRadius: "3.5rem" },
        {
          borderTopLeftRadius: "0rem",
          borderTopRightRadius: "0rem",
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "top top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      // 3. Interior content reveal timeline for the card section
      gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${window.innerHeight}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          refreshPriority: 1,
        },
      })
        .to(kicker, { opacity: 1, y: 0, duration: 0.15 })
        .to(numeral, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out" }, "<0.05")
        .to(portrait, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.4, ease: "power2.out" }, "<")
        .to(name, { opacity: 1, y: 0, duration: 0.2 }, "-=0.15")
        .to(stats, { opacity: 1, y: 0, duration: 0.2 }, "-=0.1");
    });

    ScrollTrigger.refresh();
    remeasureScroll();

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
      remeasureScroll();
    };
  }, [pinnedRef, sectionRef, enabled, reduced]);
}

/**
 * Endless marquee driven by GSAP; when velocityReactive, scroll speed
 * multiplies the marquee's timeScale, which then eases back to 1.
 */
export function useMarquee(
  trackRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
  velocityReactive: boolean,
) {
  useEffect(() => {
    if (!enabled) return;
    const track = trackRef.current;
    if (!track) return;
    const tween = gsap.to(track, { xPercent: -50, ease: "none", duration: 30, repeat: -1 });
    let st: ScrollTrigger | undefined;
    const proxy = { ts: 1 };
    if (velocityReactive) {
      st = ScrollTrigger.create({
        onUpdate(self) {
          const v = gsap.utils.clamp(1, 6, Math.abs(self.getVelocity()) / 700);
          if (v > proxy.ts) {
            proxy.ts = v;
            gsap.to(proxy, {
              ts: 1, duration: 1.4, ease: "power2.out", overwrite: true,
              onUpdate: () => tween.timeScale(proxy.ts),
            });
          }
        },
      });
    }
    return () => { st?.kill(); tween.kill(); };
  }, [trackRef, enabled, velocityReactive]);
}
