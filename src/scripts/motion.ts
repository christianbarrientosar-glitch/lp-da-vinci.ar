import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { animateNetwork } from "./network";
gsap.registerPlugin(SplitText, ScrollTrigger);
const motion = "(prefers-reduced-motion:no-preference)";
function draw(
  tl: gsap.core.Timeline,
  node: SVGGeometryElement | null,
  start: number,
  duration: number,
) {
  if (!node) return;
  const len = node.getTotalLength();
  tl.fromTo(
    node,
    { strokeDasharray: len, strokeDashoffset: len },
    { strokeDashoffset: 0, duration, ease: "none" },
    start,
  );
}
function visibleLoop(target: Element, animation: gsap.core.Animation) {
  let visible = false,
    focused = false;
  const sync = () => animation.paused(!visible || document.hidden || focused);
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });
  io.observe(target);
  const enter = () => {
      focused = true;
      sync();
    },
    leave = (e: Event) => {
      focused = target.contains((e as FocusEvent).relatedTarget as Node);
      sync();
    };
  target.addEventListener("focusin", enter);
  target.addEventListener("focusout", leave);
  document.addEventListener("visibilitychange", sync);
  sync();
  return () => {
    io.disconnect();
    animation.kill();
    document.removeEventListener("visibilitychange", sync);
    target.removeEventListener("focusin", enter);
    target.removeEventListener("focusout", leave);
  };
}
export function setupMotion(sections: HTMLElement[]) {
  const mm = gsap.matchMedia();
  mm.add(motion, () => {
    const splits: SplitText[] = [],
      cleanups: Array<() => void> = [];
    const title = document.querySelector<HTMLElement>("h1")!;
    const titleSplit = SplitText.create(title, {
      type: "words",
      mask: "words",
      aria: "auto",
    });
    splits.push(titleSplit);
    gsap.from(titleSplit.words, {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      stagger: 0.07,
      delay: 0.35,
      ease: "expo.out",
    });
    gsap.from(".hero-copy .eyebrow", {
      y: 8,
      opacity: 0,
      duration: 0.6,
      delay: 0.2,
    });
    gsap.from(".pillars>div", {
      "--rule": 0,
      y: 12,
      stagger: 0.15,
      duration: 0.7,
      delay: 0.85,
    });
    gsap.from(".navbar .nav-inner", {
      y: -16,
      duration: 0.8,
      delay: 0.15,
      ease: "power3.out",
    });
    let cancelled = false;
    const start = () => {
      if (!cancelled)
        cleanups.push(
          animateNetwork(document.querySelector(".hero-art canvas")!),
        );
    };
    const idle =
      "requestIdleCallback" in window
        ? requestIdleCallback(start, { timeout: 800 })
        : setTimeout(start, 800);
    gsap.to(".hero-art", {
      "--scroll-turn": "70deg",
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-art",
        start: "top 65%",
        end: "bottom top",
        scrub: true,
      },
    });
    gsap.to(".hero-art canvas", {
      opacity: 0.72,
      scrollTrigger: {
        trigger: "#inicio",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
    cleanups.push(
      visibleLoop(
        document.querySelector(".scroll-hint")!,
        gsap.fromTo(
          ".scroll-hint i",
          { scaleY: 0.15 },
          { scaleY: 1, duration: 1.6, repeat: -1, yoyo: true },
        ),
      ),
    );
    for (const section of sections.slice(1)) {
      const h2 = section.querySelector("h2")!;
      gsap.from(
        section.querySelectorAll(
          ".section-heading .eyebrow,.section-heading .lead",
        ),
        {
          y: 12,
          stagger: 0.08,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: h2, start: "top 89%", once: true },
        },
      );
      ScrollTrigger.create({
        trigger: h2,
        start: "top 89%",
        once: true,
        onEnter: () => {
          if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
          const split = SplitText.create(h2, {
            type: "words",
            mask: "words",
            aria: "auto",
          });
          splits.push(split);
          gsap.from(split.words, {
            yPercent: 100,
            duration: 0.8,
            stagger: 0.04,
            ease: "expo.out",
            onComplete: () => split.revert(),
          });
        },
      });
    }
    const sample = (id: string, setup: () => void) => {
      const el = document.getElementById(id)!;
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom+=300",
        once: true,
        onEnter: setup,
      });
    };
    gsap.fromTo(
      ".crisis-ink",
      { "--revealed": "8%" },
      {
        "--revealed": "100%",
        ease: "none",
        scrollTrigger: {
          trigger: ".crisis-plot",
          start: "top 86%",
          end: "bottom 60%",
          scrub: true,
        },
      },
    );
    document.querySelectorAll<HTMLElement>(".alternative").forEach((card) => {
      gsap.fromTo(
        card,
        { "--strike": 0 },
        {
          "--strike": 1,
          ease: "none",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            end: "center 67%",
            scrub: true,
          },
        },
      );
    });
    document.querySelectorAll<HTMLElement>(".milestones li").forEach((row) => {
      ScrollTrigger.create({
        trigger: row,
        start: "top 82%",
        toggleClass: "reached",
        end: "max",
      });
    });
    cleanups.push(
      visibleLoop(
        document.querySelector(".crisis")!,
        gsap.to(".pulse", {
          scale: 2.2,
          opacity: 0,
          duration: 1.4,
          repeat: -1,
          ease: "power2.out",
        }),
      ),
    );
    sample("servicios", () => {
      document
        .querySelectorAll<HTMLElement>(".service")
        .forEach((card, index) => {
          const motion = gsap.timeline({
            paused: true,
            repeat: -1,
            repeatDelay: 1.25,
            defaults: { duration: 0.5, ease: "power2.out" },
          });
          const all = (selector: string) => card.querySelectorAll(selector);
          const trace = (selector: string) =>
            all(selector).forEach((el, i) =>
              draw(motion, el as SVGGeometryElement, 0.12 * i, 0.95),
            );
          const appear = (selector: string, start: number, stagger: number) =>
            motion.from(
              all(selector),
              { scale: 0.6, opacity: 0.35, transformOrigin: "center", stagger },
              start,
            );
          switch (index) {
            case 0:
              trace(".trace");
              motion.from(
                all(".signal-fill"),
                { opacity: 0, duration: 0.9 },
                0.2,
              );
              appear(".viz-alert", 0.72, 0);
              break;
            case 1:
              trace(".strategy-route");
              appear(".decision-node", 0.15, 0.22);
              break;
            case 2:
              motion.from(
                all(".zone-shape"),
                { opacity: 0.3, y: 4, stagger: 0.075 },
                0,
              );
              trace(".coverage-route");
              appear(".map-pin", 0.32, 0.22);
              break;
            case 3:
              appear(".response", 0, 0.017);
              motion.from(
                all(".survey-bar"),
                {
                  scaleX: 0,
                  transformOrigin: "left center",
                  duration: 0.85,
                  stagger: 0.14,
                },
                0.55,
              );
              break;
            case 4:
              trace(".module-wire path");
              appear(".software-module", 0, 0.36);
              break;
          }
          const control =
            card.querySelector<HTMLButtonElement>(".viz-control")!;
          control.hidden = false;
          let inView = false;
          let paused = false;
          const sync = () => {
            motion.paused(!inView || paused || document.hidden);
          };
          const toggle = () => {
            paused = !paused;
            control.setAttribute("aria-pressed", String(paused));
            const action = paused ? "Reanudar" : "Pausar";
            control.setAttribute(
              "aria-label",
              action + " animación de servicio. " + control.dataset.description,
            );
            sync();
          };
          const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
          });
          observer.observe(card.querySelector(".micro")!);
          control.addEventListener("click", toggle);
          document.addEventListener("visibilitychange", sync);
          cleanups.push(() => {
            observer.disconnect();
            control.hidden = true;
            control.setAttribute("aria-pressed", "false");
            control.setAttribute(
              "aria-label",
              "Pausar animación de servicio. " + control.dataset.description,
            );
            control.removeEventListener("click", toggle);
            document.removeEventListener("visibilitychange", sync);
            motion.revert();
          });
        });
    });
    sample("equipo", () => {
      const el = document.querySelector(".org")!,
        tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
        });
      tl.from(".direction", { y: 16, opacity: 0, duration: 0.7 });
      draw(tl, el.querySelector(".org-lines path"), 0.45, 0.6);
      tl.from(
        ".leaders li",
        { y: 12, opacity: 0, duration: 0.5, stagger: 0.1 },
        0.9,
      )
        .from(
          ".roles li",
          { y: 5, opacity: 0.55, duration: 0.35, stagger: 0.04 },
          1.25,
        )
        .from(".unit", { opacity: 0, duration: 0.8 }, 1.5);
      cleanups.push(
        visibleLoop(
          el,
          gsap.fromTo(
            ".unit-light",
            { opacity: 0.45 },
            {
              opacity: 1,
              duration: 1.6,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            },
          ),
        ),
      );
      if (innerWidth >= 768) {
        const dot = el.querySelector("circle")!,
          paths = ["M300 0V12H100V34", "M300 0V34", "M300 0V12H500V34"];
        const signal = gsap.timeline({ repeat: -1 });
        paths.forEach((_, i) => {
          signal
            .set(dot, { attr: { cx: 300, cy: 0 }, opacity: 1 })
            .to(dot, { attr: { cy: 12 }, duration: 0.2 })
            .to(dot, { attr: { cx: [100, 300, 500][i] }, duration: 0.45 })
            .to(dot, { attr: { cy: 34 }, duration: 0.25 })
            .to(dot, { opacity: 0, duration: 0.5 })
            .to({}, { duration: 2.1 });
        });
        cleanups.push(visibleLoop(el, signal));
      }
    });
    sample("confidencialidad", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".reserve", start: "top 70%", once: true },
      });
      tl.from(".lock path", { y: -4, duration: 0.4, ease: "back.out(2)" });
      document
        .querySelectorAll<SVGGeometryElement>(".promises path")
        .forEach((p, i) => draw(tl, p, 0.2 + i * 0.12, 0.4));
    });
    gsap.fromTo(
      ".reserve-echo",
      { yPercent: -12, rotation: -12 },
      {
        yPercent: 12,
        rotation: 14,
        ease: "none",
        scrollTrigger: {
          trigger: ".reserve",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
    gsap.from(".form-panel", {
      y: 32,
      duration: 0.9,
      scrollTrigger: { trigger: ".form-panel", start: "top 80%", once: true },
    });
    gsap.from(".ghost-word", {
      y: 40,
      scrollTrigger: {
        trigger: "footer",
        scrub: true,
        start: "top bottom",
        end: "bottom bottom",
      },
    });
    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window) cancelIdleCallback(Number(idle));
      cleanups.forEach((f) => f());
      splits.forEach((s) => s.revert());
    };
  });
  mm.add("(pointer:fine) and (prefers-reduced-motion:no-preference)", () => {
    const cleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLElement>(".cta.primary").forEach((el) => {
      const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" }),
        y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
      const label = el.querySelectorAll("span");
      let engaged = false;
      const leave = () => {
        if (!engaged) return;
        engaged = false;
        gsap.to([el, ...label], {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1,.55)",
          overwrite: "auto",
        });
      };
      const move = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        const dx = e.clientX - b.left - b.width / 2,
          dy = e.clientY - b.top - b.height / 2;
        if (
          !b.width ||
          Math.abs(dx) > b.width * 0.75 ||
          Math.abs(dy) > b.height * 0.75
        ) {
          leave();
          return;
        }
        engaged = true;
        x(gsap.utils.clamp(-6, 6, dx * 0.25));
        y(gsap.utils.clamp(-6, 6, dy * 0.25));
        gsap.to(label, {
          x: gsap.utils.clamp(-5, 5, dx * 0.12),
          y: gsap.utils.clamp(-3, 3, dy * 0.12),
          duration: 0.45,
          overwrite: "auto",
        });
        el.style.setProperty("--mx", e.clientX - b.left + "px");
        el.style.setProperty("--my", e.clientY - b.top + "px");
      };
      document.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      cleanups.push(() => {
        document.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
        gsap.set([el, ...label], { clearProps: "transform" });
      });
    });
    return () => cleanups.forEach((f) => f());
  });
}
