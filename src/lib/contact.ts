export async function sendContact(form: HTMLFormElement, data: FormData) {
  if (!form.dataset.endpoint) {
    if (form.dataset.demo !== "true") throw new Error("Destino pendiente.");
    await new Promise((resolve) => setTimeout(resolve, 1200));
    console.info("Simulación local de envío.");
    return;
  }
  const response = await fetch(form.dataset.endpoint, {
    method: "POST",
    body: data,
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(18000),
  });
  if (!response.ok) throw new Error("Envío rechazado.");
}
