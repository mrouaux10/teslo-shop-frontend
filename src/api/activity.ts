// Cuántos pedidos están esperando respuesta y desde cuándo hay alguno esperando.
// Se cuenta en el cliente de la API, así entra todo: queries, mutaciones y subidas.
// Lo usa el aviso de "Waking up the server".

let pending = 0;
let waitingSince: number | null = null;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((listener) => listener());

export function requestStarted() {
  pending++;
  if (pending === 1) waitingSince = Date.now();
  notify();
}

export function requestFinished() {
  pending = Math.max(0, pending - 1);
  if (pending === 0) waitingSince = null;
  notify();
}

export function getWaitingSince() {
  return waitingSince;
}

export function subscribeToActivity(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
