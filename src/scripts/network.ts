import { geometry, onCurve, type Point } from "../lib/network";
export function animateNetwork(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d"),
    host = canvas.parentElement!;
  if (!ctx) return () => {};
  let compact = matchMedia("(max-width:767px)").matches,
    g = geometry(compact);
  const color = getComputedStyle(host).getPropertyValue("--accent").trim();
  let scale = 1,
    ox = 0,
    oy = 0,
    width = 0,
    height = 0,
    frame = 0,
    visible = false,
    last = 0,
    time = 0,
    touchUntil = 0;
  let cursor: Point | null = null,
    pointer: Point | null = null,
    previousArrivals = 0,
    pulseStart = -1;
  const fine = matchMedia("(pointer:fine)").matches;
  function resize() {
    const small = matchMedia("(max-width:767px)").matches;
    if (small !== compact) {
      compact = small;
      g = geometry(small);
      pointer = cursor = null;
    }
    width = host.clientWidth;
    height = host.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width / g.width, height / g.height);
    ox = (width - g.width * scale) / 2;
    oy = (height - g.height * scale) / 2;
  }
  function point(event: PointerEvent) {
    if (!fine && event.type !== "pointerdown") return;
    const box = host.getBoundingClientRect();
    pointer = {
      x: (event.clientX - box.left - ox) / scale,
      y: (event.clientY - box.top - oy) / scale,
    };
    if (!fine) touchUntil = time + 1.2;
  }
  function clear() {
    pointer = null;
  }
  function attract(p: Point, max: number) {
    if (!cursor) return p;
    const dx = cursor.x - p.x,
      dy = cursor.y - p.y,
      d = Math.hypot(dx, dy) || 1,
      reach = compact ? 100 : 160;
    const pull = Math.max(0, 1 - d / reach) ** 2 * max;
    return { x: p.x + (dx / d) * pull, y: p.y + (dy / d) * pull };
  }
  function paint(stamp: number) {
    frame = requestAnimationFrame(paint);
    const dt = (stamp - last) / 1000;
    if (dt < 1 / (compact ? 30 : 60)) return;
    time += Math.min(dt, 0.06);
    last = stamp;
    if (!fine && time > touchUntil) pointer = null;
    if (pointer)
      cursor = cursor
        ? {
            x: cursor.x + (pointer.x - cursor.x) * 0.08,
            y: cursor.y + (pointer.y - cursor.y) * 0.08,
          }
        : pointer;
    else cursor = null;
    const c = ctx!;
    c.clearRect(0, 0, width, height);
    c.save();
    c.translate(ox, oy);
    c.scale(scale, scale);
    if (cursor && fine) {
      c.translate((g.hub.x - cursor.x) * 0.023, (g.hub.y - cursor.y) * 0.023);
    }
    if (cursor && fine) {
      const halo = c.createRadialGradient(
        cursor.x,
        cursor.y,
        0,
        cursor.x,
        cursor.y,
        110,
      );
      halo.addColorStop(0, color);
      halo.addColorStop(1, "transparent");
      c.globalAlpha = 0.07;
      c.fillStyle = halo;
      c.fillRect(cursor.x - 110, cursor.y - 110, 220, 220);
    }
    // Dejá libre el sello del centro mientras las señales llegan por el canvas.
    c.beginPath();
    c.rect(-g.width, -g.height, g.width * 3, g.height * 3);
    c.moveTo(g.hub.x + (compact ? 15 : 23), g.hub.y);
    c.arc(g.hub.x, g.hub.y, compact ? 15 : 23, 0, Math.PI * 2, true);
    c.clip("evenodd");
    c.strokeStyle = color;
    c.fillStyle = color;
    const t = Math.max(0, time - 1.2);
    let arrivals = 0;
    for (let i = 0; i < (compact ? 3 : 7); i++) {
      const pos = t * (0.06 + (i % 7) * 0.01) + ((i * 0.38197) % 1);
      arrivals += Math.floor(pos);
      const spoke = g.spokes[i % g.spokes.length];
      for (let j = 3; j >= 0; j--) {
        const p = attract(
          onCurve(
            Math.min(1, 1 - (pos % 1) + j * 0.012),
            g.hub,
            spoke.control,
            spoke.end,
          ),
          40,
        );
        c.globalAlpha =
          (j ? [0, 0.38, 0.2, 0.1][j] : 0.94) * Math.min(1, t * 2);
        c.beginPath();
        c.arc(p.x, p.y, j ? 1.4 : 2.1, 0, 2 * Math.PI);
        c.fill();
      }
    }
    if (arrivals !== previousArrivals) {
      pulseStart = time;
      previousArrivals = arrivals;
    }
    const pulse = (time - pulseStart) / 0.6;
    if (pulse >= 0 && pulse < 1) {
      c.globalAlpha = (1 - pulse) * 0.55;
      c.beginPath();
      c.arc(g.hub.x, g.hub.y, 25 + pulse * 9, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }
  function sync() {
    cancelAnimationFrame(frame);
    host.classList.toggle("in-view", visible && !document.hidden);
    if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(paint);
    }
  }
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    sync();
  });
  observer.observe(host);
  const size = new ResizeObserver(resize);
  size.observe(host);
  resize();
  host.classList.add("playing");
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerdown", point);
  host.addEventListener("pointerleave", clear);
  document.addEventListener("visibilitychange", sync);
  return () => {
    observer.disconnect();
    size.disconnect();
    cancelAnimationFrame(frame);
    host.classList.remove("playing", "in-view");
    ctx.clearRect(0, 0, width, height);
    host.removeEventListener("pointermove", point);
    host.removeEventListener("pointerdown", point);
    host.removeEventListener("pointerleave", clear);
    document.removeEventListener("visibilitychange", sync);
  };
}
