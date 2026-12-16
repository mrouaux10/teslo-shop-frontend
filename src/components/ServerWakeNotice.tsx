import { useEffect, useState, useSyncExternalStore } from 'react';

import { oldestPendingSince, subscribeToActivity } from '../api/activity';
import { Spinner } from './ui/Spinner';

// Despierta, la API contesta en un segundo. Si tarda más que esto, casi seguro está dormida.
export const WAKE_NOTICE_AFTER_SECONDS = 4;

// La API está en el plan gratis de Render, que se duerme a los 15 minutos sin uso.
// El primer pedido después tarda cerca de un minuto, y sin este aviso la app parece rota.
export function ServerWakeNotice() {
  const since = useSyncExternalStore(subscribeToActivity, oldestPendingSince);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (since === null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [since]);

  const seconds = since === null ? 0 : Math.floor((now - since) / 1000);
  const visible = seconds >= WAKE_NOTICE_AFTER_SECONDS;

  // La región role="status" está siempre para que el lector de pantalla anuncie lo que aparece
  return (
    <div className="wake" role="status">
      {visible && (
        <div className="wake__notice">
          <Spinner />
          <div className="wake__text">
            <p className="wake__title">Waking up the server…</p>
            <p className="wake__detail">
              The API runs on a free plan that sleeps when nobody uses it. The first request can
              take up to a minute; after that, everything is fast.
            </p>
          </div>
          <span className="wake__seconds" aria-hidden="true">
            {seconds}s
          </span>
        </div>
      )}
    </div>
  );
}
