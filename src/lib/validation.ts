import { site } from "../content/site";
export function fieldError(name: string, data: FormData): string {
  const value = String(data.get(name) ?? "").trim();
  switch (name) {
    case "nombre":
      return value.length < 2 || value.length > 80
        ? "Escribí tu nombre y apellido."
        : "";
    case "cargo":
      return value.length < 2 || value.length > 100
        ? "Contanos tu cargo o candidatura."
        : "";
    case "provincia":
      return site.form.provinces.includes(value) ? "" : "Elegí una provincia.";
    case "localidad":
      return value.length > 80 ? "Usá hasta 80 caracteres." : "";
    case "necesidad":
      return !value
        ? "Contanos qué necesitás."
        : value.length < 20
          ? "Sumá un poco más de detalle (mínimo 20 caracteres)."
          : value.length > 1500
            ? "Usá hasta 1500 caracteres."
            : "";
    case "email":
      return !value
        ? "Escribí tu email."
        : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
          ? ""
          : "Revisá el email: parece incompleto.";
    case "telefono":
      return value && !/^[+\d ()-]{8,20}$/.test(value)
        ? "Revisá el número de teléfono."
        : "";
    case "conformidad":
      return value === "si"
        ? ""
        : "Necesitamos tu conformidad para responderte.";
    default:
      return "";
  }
}
