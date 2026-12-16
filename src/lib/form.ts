// Lleva el foco al primer campo con error, para quien usa teclado o lector de pantalla
export function focusFirstError(form: HTMLFormElement | null) {
  form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
}
