import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { track } from "../lib/analytics";
gsap.registerPlugin(ScrollTrigger);
const reduced = matchMedia("(prefers-reduced-motion:reduce)"),
  desktop = matchMedia("(min-width:1024px) and (pointer:fine)");
const nav = document.querySelector<HTMLElement>(".navbar")!,
  rail = document.querySelector<HTMLElement>(".rail")!;
const menu = document.querySelector<HTMLDialogElement>("#mobile-menu")!,
  toggle = document.querySelector<HTMLButtonElement>(".menu-toggle")!;
const sections = Array.from(
  document.querySelectorAll<HTMLElement>("main section[id]"),
);
const railLinks = Array.from(rail.querySelectorAll<HTMLAnchorElement>("ol a"));
const navLinks = Array.from(nav.querySelectorAll<HTMLAnchorElement>("nav a"));
const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
let smooth: Lenis | null = null,
  scheduled = false,
  lastIndex = -1;
function tick(t: number) {
  smooth?.raf(t * 1000);
}
function setupScroll() {
  gsap.ticker.remove(tick);
  smooth?.destroy();
  smooth = null;
  if (!reduced.matches && desktop.matches) {
    smooth = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });
    smooth.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }
}
setupScroll();
desktop.addEventListener("change", setupScroll);
reduced.addEventListener("change", setupScroll);
function update() {
  scheduled = false;
  const y = window.scrollY,
    mid = innerHeight * 0.5;
  const index = Math.max(
    0,
    sections.reduce(
      (active, s, i) => (s.getBoundingClientRect().top <= mid ? i : active),
      -1,
    ),
  );
  const footer =
    document.querySelector("footer")!.getBoundingClientRect().top < mid;
  nav.classList.toggle("scrolled", y > 80);
  nav.classList.toggle(
    "night",
    sections[7].getBoundingClientRect().top <= nav.offsetHeight,
  );
  rail.classList.toggle("night", index >= 7);
  const rect = sections[index].getBoundingClientRect();
  rail.style.setProperty(
    "--progress",
    String(Math.max(0, Math.min(1, (mid - rect.top) / rect.height))),
  );
  nav.style.setProperty(
    "--read",
    String(
      y / Math.max(1, document.documentElement.scrollHeight - innerHeight),
    ),
  );
  document.documentElement.classList.toggle("past-hero", y > 100);
  const current = footer ? 9 : index;
  if (lastIndex === current) return;
  lastIndex = current;
  const label = rail.querySelector<HTMLElement>(".rail-index")!,
    name = rail.querySelector<HTMLElement>(".rail-name")!;
  label.textContent = footer ? "—" : numerals[index];
  name.textContent = footer
    ? "Da Vinci"
    : railLinks[index].getAttribute("aria-label")!.split(", ")[1];
  if (!reduced.matches) {
    gsap.fromTo(
      label,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, overwrite: true },
    );
    gsap.fromTo(name, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  }
  for (const a of [...railLinks, ...navLinks]) {
    if (!footer && a.hash === "#" + sections[index].id)
      a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  }
}
function queue() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(update);
  }
}
window.addEventListener("scroll", queue, { passive: true });
window.addEventListener("resize", queue);
update();
let closingForLink = false;
function closeMenu() {
  if (menu.open) menu.close();
}
toggle.addEventListener("click", () => {
  menu.showModal();
  toggle.setAttribute("aria-expanded", "true");
  smooth?.stop();
  menu.querySelector<HTMLElement>("button")?.focus();
  if (!reduced.matches)
    gsap.fromTo(
      menu.querySelectorAll("nav a"),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: "power3.out" },
    );
});
menu.querySelector(".close-menu")!.addEventListener("click", closeMenu);
menu.addEventListener("close", () => {
  toggle.setAttribute("aria-expanded", "false");
  smooth?.start();
  if (!closingForLink) toggle.focus({ preventScroll: true });
  closingForLink = false;
});
matchMedia("(min-width:768px)").addEventListener("change", (e) => {
  if (e.matches) closeMenu();
});
document.addEventListener("click", (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!a) return;
  const target = document.getElementById(a.hash.slice(1));
  if (!target) return;
  if (a.dataset.cta) track("cta_click", { location: a.dataset.cta });
  e.preventDefault();
  closingForLink = menu.open;
  closeMenu();
  history.pushState(null, "", a.hash);
  const focus = () => {
    const heading = a.classList.contains("up")
      ? document.querySelector<HTMLElement>(".skip")
      : target.querySelector<HTMLElement>("h1,h2") || target;
    heading?.focus({ preventScroll: true });
  };
  const offset = target.id === "inicio" ? 0 : -(nav.offsetHeight + 10);
  if (smooth && !reduced.matches)
    smooth.scrollTo(target, {
      offset,
      duration: 1.4,
      onComplete: focus,
      force: true,
    });
  else {
    window.scrollTo({
      top: window.scrollY + target.getBoundingClientRect().top + offset,
      behavior: reduced.matches ? "instant" : "smooth",
    });
    requestAnimationFrame(focus);
  }
});
const lazy = (id: string, run: () => void) => {
  const obs = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        obs.disconnect();
        run();
      }
    },
    { rootMargin: "300px" },
  );
  obs.observe(document.getElementById(id)!);
};
lazy("formulario", () =>
  import("./form").then((m) =>
    m.setupForm(document.querySelector("[data-contact]")!),
  ),
);
lazy("galileo", () => import("./flow").then((m) => m.setupFlow()));
lazy("territorio", () => import("./territory").then((m) => m.setupTerritory()));
import("./motion").then((m) => m.setupMotion(sections));
document.fonts.ready.then(() => {
  ScrollTrigger.refresh();
  queue();
});
