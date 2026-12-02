import { gsap } from "gsap";
export function setupTerritory() {
  const root = document.getElementById("territorio")!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-area]")];
  const paths = [
    ...root.querySelectorAll<SVGPathElement>(
      "[data-region],[data-region-copy]",
    ),
  ];
  const tip = root.querySelector<HTMLElement>("output")!;
  function highlight(code: string | null) {
    for (const p of paths)
      p.classList.toggle(
        "highlight",
        Boolean(code) && (p.dataset.region ?? p.dataset.regionCopy) === code,
      );
    buttons.forEach((b) =>
      b.classList.toggle("highlight", Boolean(code) && b.dataset.area === code),
    );
    tip.hidden = !code;
    if (code)
      tip.textContent =
        buttons.find((b) => b.dataset.area === code)?.textContent || "";
  }
  [...buttons, ...paths].forEach((el) => {
    const code = el.dataset.area || el.dataset.region || el.dataset.regionCopy!;
    const select = () => highlight(code);
    el.addEventListener("pointerenter", select);
    el.addEventListener("focus", select);
    el.addEventListener("click", select);
    el.addEventListener("pointerleave", () => {
      if (!el.matches(":focus-visible")) highlight(null);
    });
    el.addEventListener("blur", () => highlight(null));
  });
  gsap.matchMedia().add("(prefers-reduced-motion:no-preference)", () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: root.querySelector(".map"),
        start: "top 84%",
        once: true,
      },
    });
    tl.from(".map", { opacity: 0.7, y: 7, duration: 0.55 });
    buttons.forEach((b, i) => {
      const targets = paths.filter(
        (p) => (p.dataset.region ?? p.dataset.regionCopy) === b.dataset.area,
      );
      tl.from(
        targets,
        { fill: "var(--off)", duration: 0.6 },
        0.4 + i * (innerWidth < 768 ? 0.09 : 0.16),
      );
      tl.from(b, { opacity: 0.6, duration: 0.35 }, 0.4 + i * 0.22);
      for (const path of targets) {
        const ring = path.cloneNode(false) as SVGPathElement;
        ring.removeAttribute("tabindex");
        ring.removeAttribute("role");
        ring.removeAttribute("aria-label");
        ring.removeAttribute("data-region");
        ring.removeAttribute("data-region-copy");
        ring.setAttribute("class", "map-ring");
        ring.setAttribute("aria-hidden", "true");
        path.parentNode!.appendChild(ring);
        tl.fromTo(
          ring,
          { scale: 1, opacity: 0.8 },
          {
            scale: 1.1,
            opacity: 0,
            duration: 1.2,
            transformOrigin: "50% 50%",
            immediateRender: false,
          },
          0.4 + i * 0.22,
        );
      }
    });
    return () => root.querySelectorAll(".map-ring").forEach((n) => n.remove());
  });
}
