type Events = {
  cta_click: { location: string };
  galileo_source_hover: { source: string };
  form_start: undefined;
  form_submit_success: { provincia: string; servicios: string[] };
  form_submit_error: undefined;
  form_validation_error: { field: string };
};
export function track<K extends keyof Events>(
  _event: K,
  _props?: Events[K],
): void {}
