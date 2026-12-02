export type Point = { x: number; y: number };
export function geometry(mobile = false) {
  let seed = 1907;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const hub = mobile ? { x: 270, y: 152 } : { x: 344, y: 295 };
  const width = mobile ? 540 : 620,
    height = mobile ? 300 : 590;
  const spokes = Array.from({ length: mobile ? 3 : 5 }, (_, i) => {
    const a = (i / (mobile ? 3 : 5)) * 2 * Math.PI - 1.85,
      rad = (mobile ? 145 : 288) * (0.75 + random() * 0.4);
    const end = {
      x: hub.x + Math.cos(a) * rad * 1.32,
      y: hub.y + Math.sin(a) * rad,
    };
    const control = {
      x: (hub.x + end.x) / 2 - Math.sin(a) * 78,
      y: (hub.y + end.y) / 2 + Math.cos(a) * 70,
    };
    return { end, control };
  });
  const stars: Point[] = [];
  for (let i = 0; stars.length < (mobile ? 7 : 16) && i < 10000; i++) {
    const p = { x: random() * width, y: random() * height };
    if (
      stars.every((n) => Math.hypot(n.x - p.x, n.y - p.y) > (mobile ? 40 : 47))
    )
      stars.push(p);
  }
  const edges = stars.flatMap((p, i) => {
    let best = -1,
      d = Infinity;
    stars.forEach((n, j) => {
      const dist = Math.hypot(p.x - n.x, p.y - n.y);
      if (i !== j && dist < d) {
        best = j;
        d = dist;
      }
    });
    return best >= 0 ? [[i, best]] : [];
  });
  return { hub, spokes, stars, edges, width, height };
}
export function onCurve(t: number, a: Point, b: Point, c: Point): Point {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * b.x + t * t * c.x,
    y: u * u * a.y + 2 * u * t * b.y + t * t * c.y,
  };
}
