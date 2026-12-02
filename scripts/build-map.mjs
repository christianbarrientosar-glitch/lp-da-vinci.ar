import { readFile, writeFile } from "node:fs/promises";
// Fuente: Instituto Geográfico Nacional (IGN), capa Provincia distribuida por Georef.
// Libre uso con atribución. Las claves son códigos INDEC.
const source = process.argv[2];
const data = source
  ? JSON.parse(await readFile(source, "utf8"))
  : await fetch("https://infra.datos.gob.ar/georef/provincias.geojson").then(
      (response) => {
        if (!response.ok)
          throw new Error("No se pudo obtener la capa Provincia.");
        return response.json();
      },
    );
if (data.features.length !== 24)
  throw new Error("Se esperaban 24 jurisdicciones.");
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = dx * dx + dy * dy;
  let index = 0,
    maximum = tolerance * tolerance;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const t = length
      ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / length))
      : 0;
    const distance = (x - a[0] - t * dx) ** 2 + (y - a[1] - t * dy) ** 2;
    if (distance > maximum) {
      maximum = distance;
      index = i;
    }
  }
  return index
    ? [
        ...simplify(points.slice(0, index + 1), tolerance).slice(0, -1),
        ...simplify(points.slice(index), tolerance),
      ]
    : [a, b];
}
const continent = ([x, y]) => [45 + (x + 74) * 12.1, 20 + (-21 - y) * 16.6];
const caba = ([x, y]) => [373 + (x + 58.45) * 285, 228 + (-34.62 - y) * 344];
const paths = {};
const path = (rings, project, tolerance) =>
  rings
    .map((ring) => {
      let p = simplify(ring.map(project), tolerance);
      if (p.length < 4) return "";
      return (
        "M" +
        p
          .slice(0, -1)
          .map((point) => point.map((n) => Number(n.toFixed(1))).join(" "))
          .join("L") +
        "Z"
      );
    })
    .join("");
for (const { geometry, properties } of data.features) {
  const groups =
    geometry.type === "MultiPolygon"
      ? geometry.coordinates
      : [geometry.coordinates];
  if (properties.id === "02") paths.cabaInset = path(groups[0], caba, 0.55);
  if (properties.id === "94") {
    // Separadas de la geometría resaltada y de su área interactiva.
    paths.malvinas = groups
      .filter((poly) => {
        const [longitude, latitude] = poly[0][0];
        return (
          longitude >= -62 &&
          longitude <= -57 &&
          latitude >= -53.2 &&
          latitude <= -50.8
        );
      })
      .map((poly) => path(poly, continent, 0.38))
      .join("");
    if (!paths.malvinas)
      throw new Error("Falta el contorno de las Islas Malvinas.");
  }
  paths[properties.id] = groups
    .filter((poly) => {
      if (properties.id !== "94") return true;
      // Encuadre del archipiélago fueguino en el mapa de cobertura.
      const [longitude, latitude] = poly[0][0];
      return longitude < -63 && latitude > -56 && latitude < -52;
    })
    .map((poly) => path(poly, continent, properties.id === "02" ? 0.03 : 0.65))
    .join("");
}
await writeFile("src/assets/provincias.json", JSON.stringify(paths));
console.log(
  "24 jurisdicciones. Geometría simplificada con un recuadro para CABA.",
);
