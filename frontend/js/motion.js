/**
 * BROCODE Digital — Cinematic Motion Engine (GSAP + ScrollTrigger)
 * --------------------------------------------------------------------------
 * Restrained, purposeful motion language:
 *   - Smooth page entrance choreography (hero + nav)
 *   - ScrollTrigger section headline & row reveals
 *   - Clip-path unveils on showcase visuals & founder portraits
 *   - Subtle scroll-scrubbed depth parallax on project mockups
 *   - Gentle desktop magnetic button interaction (quickTo)
 *   - Strictly disabled under prefers-reduced-motion
 */

const GSAP_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.12.7/+esm";
const SCROLLTRIGGER_CDN = "https://cdn.jsdelivr.net/npm/gsap@3.12.7/ScrollTrigger/+esm";

export async function initCinematicMotion() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) return;

  let gsap;
  let ScrollTrigger;
  try {
    const [gsapMod, stMod] = await Promise.all([
      import(GSAP_CDN),
      import(SCROLLTRIGGER_CDN),
    ]);
    gsap = gsapMod.gsap || gsapMod.default;
    ScrollTrigger = stMod.ScrollTrigger || stMod.default;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
  } catch (_) {
    // Graceful fallback: existing CSS/IntersectionObserver reveals continue smoothly
    return;
  }

  document.documentElement.classList.add("gsap-ready");

  // 1. Subtle Page Entrance Choreography (Navbar + Hero Copy)
  const heroTl = gsap.timeline({ defaults: { ease: "power4.out" } });
  heroTl
    .from(".navbar", {
      y: -14,
      opacity: 0,
      duration: 0.7,
      clearProps: "transform,opacity",
    })
    .from(
      [".hero-eyebrow", ".hero-title", ".hero-sub", ".hero-actions"],
      {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        clearProps: "transform,opacity",
      },
      "-=0.45"
    );

  // 2. Architectural Section Titles & Service Rows (fast, never stuck dim)
  const revealImmediatelyIfVisible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.98) {
      gsap.set(el, { y: 0, opacity: 1 });
      return true;
    }
    return false;
  };

  gsap.utils.toArray(".section-title, .contact-title, .contact-sub").forEach((el) => {
    if (revealImmediatelyIfVisible(el)) return;
    gsap.fromTo(
      el,
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.68,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 96%",
          once: true,
        },
      }
    );
  });

  // Safety net: ensure contact headline is always crisp 100% opacity near bottom
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 100) {
        gsap.set([".contact-title", ".contact-sub"], { opacity: 1, y: 0 });
      }
    },
    { passive: true }
  );

  gsap.utils.toArray(".service-row").forEach((row) => {
    gsap.fromTo(
      row,
      { y: 30, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: row,
          start: "top 86%",
          once: true,
        },
      }
    );
  });

  // 3. Cinematic Clip-Path Reveals for Showcase Visuals & Founder Portraits
  gsap.utils.toArray(".showcase-visual, .portrait-frame").forEach((panel) => {
    gsap.fromTo(
      panel,
      {
        clipPath: "inset(9% 0% 0% 0% round 24px)",
        opacity: 0.25,
      },
      {
        clipPath: "inset(0% 0% 0% 0% round 24px)",
        opacity: 1,
        duration: 1.05,
        ease: "power3.out",
        clearProps: "clipPath",
        scrollTrigger: {
          trigger: panel,
          start: "top 85%",
          once: true,
        },
      }
    );
  });

  // 4. Subtle Scroll-Scrubbed Parallax on Project Mockups Inside Showcase Panels
  gsap.utils.toArray(".showcase-visual").forEach((visual) => {
    const inner = visual.querySelector(".stage-frame, .stage-duo-phone");
    if (!inner) return;
    gsap.fromTo(
      inner,
      { yPercent: 5 },
      {
        yPercent: -5,
        ease: "none",
        scrollTrigger: {
          trigger: visual,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.9,
        },
      }
    );
  });

  // 5. Kinetic Process Nodes Staggered Unveil
  const processTrack = document.querySelector(".process-track");
  if (processTrack) {
    gsap.from(".process-node", {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.1,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: processTrack,
        start: "top 86%",
        once: true,
      },
    });
  }

  // 6. Subtle Magnetic Button Interactions (Desktop fine pointer only)
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer) {
    document.querySelectorAll(".btn-solid, .nav-cta").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });

      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        xTo(Math.max(-8, Math.min(8, dx)));
        yTo(Math.max(-6, Math.min(6, dy)));
      });

      btn.addEventListener("pointerleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  // Keep ScrollTrigger synced after fonts/3D canvas settle
  window.addEventListener(
    "load",
    () => {
      ScrollTrigger.refresh();
    },
    { once: true }
  );
}
