/**
 * The API sleeps on Render's free plan. A slow first request has to read as "waking up",
 * not as a broken page, and a fast one must not flash the notice at all.
 */
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { trackRequest } from '../src/api/activity';
import { ServerWakeNotice, WAKE_NOTICE_AFTER_SECONDS } from '../src/components/ServerWakeNotice';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('ServerWakeNotice', () => {
  it('appears while a request takes long and goes away when it answers', () => {
    render(<ServerWakeNotice />);
    let settle = () => {};
    act(() => {
      settle = trackRequest();
    });

    act(() => vi.advanceTimersByTime((WAKE_NOTICE_AFTER_SECONDS - 1) * 1000));
    expect(screen.queryByText('Waking up the server…')).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText('Waking up the server…')).toBeInTheDocument();

    act(() => settle());
    expect(screen.queryByText('Waking up the server…')).not.toBeInTheDocument();
  });

  it('does not show up for quick requests', () => {
    render(<ServerWakeNotice />);

    for (let i = 0; i < 5; i++) {
      act(() => {
        const settle = trackRequest();
        vi.advanceTimersByTime(1500);
        settle();
      });
    }

    expect(screen.queryByText('Waking up the server…')).not.toBeInTheDocument();
  });
});
