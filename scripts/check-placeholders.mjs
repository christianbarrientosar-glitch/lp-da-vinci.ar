import { readdir, readFile } from "node:fs/promises";
let count = 0;
for (const path of await readdir("dist", { recursive: true })) {
  if (!path.endsWith(".html")) continue;
  const html = await readFile("dist/" + path, "utf8");
  for (const [match] of html.matchAll(/\[PENDIENTE:[^\]]+\]|\[XX\]/g)) {
    console.warn(path + " → " + match);
    count++;
  }
}
console.log(count + " apariciones pendientes en el sitio.");
