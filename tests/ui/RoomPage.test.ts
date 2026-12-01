import { cleanup, render } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { invalidateAll } = vi.hoisted(() => ({ invalidateAll: vi.fn() }));

vi.mock('$app/navigation', () => ({ invalidateAll }));

import RoomPage from '../../src/routes/room/[code]/+page.svelte';

class TestEventSource {
  static instances: TestEventSource[] = [];

  readonly listeners = new Map<string, Set<EventListener>>();
  closed = false;

  constructor(readonly url: string) {
    TestEventSource.instances.push(this);
  }

  addEventListener(type: string, listener: EventListener): void {
    const listeners = this.listeners.get(type) ?? new Set<EventListener>();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  removeEventListener(type: string, listener: EventListener): void {
    this.listeners.get(type)?.delete(listener);
  }

  emit(type: string): void {
    for (const listener of this.listeners.get(type) ?? []) listener(new Event(type));
  }

  close(): void {
    this.closed = true;
  }
}

afterEach(() => {
  cleanup();
  invalidateAll.mockClear();
  TestEventSource.instances = [];
  vi.unstubAllGlobals();
});

describe('room synchronization', () => {
  it('refreshes the SvelteKit view on SSE events and closes the stream on unmount', () => {
    vi.stubGlobal('EventSource', TestEventSource);
    const view = {
      roomId: 'room-id',
      code: 'ABC234',
      status: 'lobby' as const,
      isHost: true,
      participantId: 'host-id',
      participants: [{ id: 'host-id', nickname: 'Ada', seat: 0 }],
      game: null,
    };

    const rendered = render(RoomPage, {
      data: { code: view.code, suggestedNickname: '', view },
      form: null,
    });

    const events = TestEventSource.instances[0];
    expect(events?.url).toBe('/room/ABC234/events');
    events?.emit('connected');
    events?.emit('room-changed');
    expect(invalidateAll).toHaveBeenCalledTimes(2);

    rendered.unmount();
    expect(events?.closed).toBe(true);
  });
});
