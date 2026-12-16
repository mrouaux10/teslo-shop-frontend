// La API duerme en el plan gratis de Render. Un primer pedido lento tiene que leerse como
// "despertando", no como una página rota, y uno rápido no tiene que mostrar el aviso.
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestFinished, requestStarted } from '../src/api/activity';
import { ServerWakeNotice, WAKE_NOTICE_AFTER_SECONDS } from '../src/components/ServerWakeNotice';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('ServerWakeNotice', () => {
  it('aparece si un pedido tarda y se va cuando llega la respuesta', () => {
    render(<ServerWakeNotice />);
    act(() => requestStarted());

    act(() => vi.advanceTimersByTime((WAKE_NOTICE_AFTER_SECONDS - 1) * 1000));
    expect(screen.queryByText('Waking up the server…')).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('Waking up the server…')).toBeInTheDocument();

    act(() => requestFinished());
    expect(screen.queryByText('Waking up the server…')).not.toBeInTheDocument();
  });

  it('no aparece con pedidos rápidos', () => {
    render(<ServerWakeNotice />);

    for (let i = 0; i < 5; i++) {
      act(() => {
        requestStarted();
        vi.advanceTimersByTime(1500);
        requestFinished();
      });
    }

    expect(screen.queryByText('Waking up the server…')).not.toBeInTheDocument();
  });
});
