import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { track } from "../lib/analytics";

gsap.registerPlugin(ScrollTrigger);
const svgNS = "http://www.w3.org/2000/svg";
const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function setupFlow() {
  const root = document.querySelector<HTMLElement>(".flow")!;
  const svg = root.querySelector<SVGSVGElement>(".flow-wires")!;
  const layers = svg.querySelector(".routes")!;
  const particles = svg.querySelector(".packets")!;
  const sources = [
    ...root.querySelectorAll<HTMLButtonElement>("[data-source]"),
  ];
  const products = [...root.querySelectorAll<HTMLElement>("[data-product]")];
  const core = root.querySelector<HTMLElement>(".core")!;
  const pause = root.querySelector<HTMLButtonElement>(".pause")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 767px)");
  let progress = 0,
    elapsed = 0,
    visible = false,
    paused = false;
  let selected = -1;

  const tracks = [...sources, ...products].map((node, index) => {
    const base = document.createElementNS(svgNS, "path");
    const ink = document.createElementNS(svgNS, "path");
    const dot = document.createElementNS(svgNS, "circle");
    const incoming = index < sources.length;
    base.classList.add("route-base");
    ink.classList.add("route-ink");
    ink.setAttribute("pathLength", "1");
    ink.setAttribute("stroke-dasharray", "1 1");
    dot.setAttribute("r", incoming ? "3.2" : "4");
    dot.classList.toggle("outgoing", !incoming);
    layers.append(base, ink);
    particles.append(dot);
    return { node, incoming, base, ink, dot, length: 0, drawn: 0 };
  });

  function paintPackets() {
    for (const [i, t] of tracks.entries()) {
      const phase =
        (elapsed * (t.incoming ? 0.28 : 0.37) + progress * 0.65 + i * 0.31) % 1;
      const shown =
        t.length > 0 &&
        t.drawn >= phase &&
        !reduced.matches &&
        !paused &&
        (selected < 0 || selected === i);
      t.dot.style.opacity = shown ? "1" : "0";
      if (!shown) continue;
      const pt = t.ink.getPointAtLength(t.length * phase);
      t.dot.setAttribute("cx", String(pt.x));
      t.dot.setAttribute("cy", String(pt.y));
    }
  }

  function render() {
    for (const [i, t] of tracks.entries()) {
      const start = t.incoming
        ? 0.014 * i
        : 0.44 + (i - sources.length) * 0.045;
      const fraction = clamp((progress - start) / (t.incoming ? 0.46 : 0.39));
      t.drawn = reduced.matches || paused || selected === i ? 1 : fraction;
      t.ink.style.strokeDashoffset = String(1 - t.drawn);
    }
    paintPackets();
  }

  function tick(_time: number, delta: number) {
    elapsed += Math.min(delta, 65) / 1000;
    core.style.setProperty(
      "--spin",
      ((progress * 120 + elapsed * 14) % 360) + "deg",
    );
    paintPackets();
  }

  function sync() {
    gsap.ticker.remove(tick);
    if (visible && !document.hidden && !paused && !reduced.matches)
      gsap.ticker.add(tick);
    pause.hidden = reduced.matches;
    pause.textContent = paused ? "Reanudar animación" : "Pausar animación";
    pause.setAttribute("aria-pressed", String(paused));
    render();
  }

  function layout() {
    const box = svg.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const c = core.getBoundingClientRect();
    const cx = c.left - box.left + c.width / 2,
      cy = c.top - box.top + c.height / 2;
    for (const [i, t] of tracks.entries()) {
      const b = t.node.getBoundingClientRect();
      const y = b.top - box.top + b.height / 2;
      let path: string;
      if (compact.matches && t.incoming) {
        const left = i % 2 === 0;
        const x = (left ? b.right : b.left) - box.left;
        const lane = cx + (left ? -1 : 1) * (4 + Math.floor(i / 2) * 2);
        const end = cy - c.height / 2;
        path = `M${x} ${y} Q${lane} ${y} ${lane} ${y + 13} V${end - 16} Q${lane} ${end - 8} ${cx} ${end}`;
      } else if (compact.matches) {
        const x = b.left - box.left,
          lane = x - 13;
        path = `M${cx - c.width / 2} ${cy} H${lane + 12} Q${lane} ${cy} ${lane} ${cy + 12} V${y - 9} Q${lane} ${y} ${x} ${y}`;
      } else {
        const x = (t.incoming ? b.right : b.left) - box.left;
        const hubX = cx + ((t.incoming ? -1 : 1) * c.width) / 2;
        const mid = (x + hubX) / 2;
        path = t.incoming
          ? `M${x} ${y} C${mid} ${y} ${mid} ${cy} ${hubX} ${cy}`
          : `M${hubX} ${cy} C${mid} ${cy} ${mid} ${y} ${x} ${y}`;
      }
      t.base.setAttribute("d", path);
      t.ink.setAttribute("d", path);
      t.length = t.ink.getTotalLength();
    }
    render();
  }

  function light(index: number) {
    selected = index;
    tracks.forEach((t, i) => t.ink.classList.toggle("lit", i === selected));
    sources.forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === selected)),
    );
    render();
  }

  tracks.forEach(({ node }, i) => {
    node.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      light(i);
      if (i < sources.length)
        track("galileo_source_hover", {
          source: node.textContent?.trim() || "",
        });
    });
    node.addEventListener("pointerleave", () => {
      if (!node.matches(":focus-visible")) light(-1);
    });
    node.addEventListener("focus", () => light(i));
    node.addEventListener("blur", () => light(-1));
  });
  sources.forEach((button, i) =>
    button.addEventListener("click", () => light(i)),
  );
  pause.addEventListener("click", () => {
    paused = !paused;
    sync();
  });
  const scroll = ScrollTrigger.create({
    trigger: root,
    start: "top 90%",
    end: "bottom 68%",
    onUpdate: (self) => {
      progress = self.progress;
      render();
    },
    onRefresh: (self) => {
      progress = self.progress;
      layout();
    },
  });
  const size = new ResizeObserver(() => {
    layout();
    scroll.refresh();
  });
  size.observe(root);
  size.observe(root.querySelector(".source-list")!);
  size.observe(root.querySelector(".products")!);
  document.fonts.ready.then(() => {
    layout();
    scroll.refresh();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(root);
  document.addEventListener("visibilitychange", sync);
  reduced.addEventListener("change", sync);
  layout();
  sync();
}
