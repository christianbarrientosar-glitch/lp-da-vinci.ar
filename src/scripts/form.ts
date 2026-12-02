import { fieldError } from "../lib/validation";
import { sendContact } from "../lib/contact";
import { track } from "../lib/analytics";
export function setupForm(form: HTMLFormElement) {
  form.noValidate = true;
  let started: number | null = null,
    busy = false;
  const fields = Array.from(
    form.querySelectorAll<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >("[name]"),
  ).filter((el) => document.getElementById("error-" + el.name));
  const submit = form.querySelector<HTMLButtonElement>(".send")!,
    status = submit.querySelector("span")!;
  const general = form.querySelector<HTMLElement>("[data-general]")!,
    failure = form.querySelector<HTMLElement>("[data-failed]")!;
  const success = form.parentElement!.querySelector<HTMLElement>(".success")!;
  submit.disabled = false;
  function check(el: (typeof fields)[number], data = new FormData(form)) {
    const error = fieldError(el.name, data);
    document.getElementById("error-" + el.name)!.textContent = error;
    el.setAttribute("aria-invalid", String(Boolean(error)));
    return !error;
  }
  form.addEventListener("focusin", () => {
    if (started === null) {
      started = Date.now();
      track("form_start");
    }
  });
  fields.forEach((el) => {
    el.addEventListener("blur", () => check(el));
    el.addEventListener("input", () => {
      if (el.getAttribute("aria-invalid") === "true") check(el);
      if (el.name === "necesidad")
        document.getElementById("count")!.textContent =
          el.value.length + " / 1500";
    });
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(form);
    const invalid = fields.filter((el) => !check(el, data));
    general.hidden = invalid.length === 0;
    failure.hidden = true;
    if (invalid.length) {
      invalid[0].focus();
      track("form_validation_error", { field: invalid[0].name });
      return;
    }
    busy = true;
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    status.textContent = "Enviando…";
    try {
      const trapped = Boolean(data.get("website"));
      if (!trapped) await sendContact(form, data);
      if (!trapped)
        track("form_submit_success", {
          provincia: String(data.get("provincia")),
          servicios: data.getAll("servicios").map(String),
        });
      success.querySelector("p")!.textContent = form.dataset.thanks!.replace(
        /\{(nombre|email)\}/g,
        (_, key) => String(data.get(key) ?? ""),
      );
      form.hidden = true;
      success.hidden = false;
      success.querySelector("h3")!.focus();
    } catch {
      failure.hidden = false;
      track("form_submit_error");
    } finally {
      busy = false;
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      status.textContent = "Enviar";
    }
  });
  success.querySelector("button")!.addEventListener("click", () => {
    form.reset();
    started = null;
    success.hidden = true;
    form.hidden = false;
    document.getElementById("count")!.textContent = "0 / 1500";
    fields[0].focus();
  });
}
