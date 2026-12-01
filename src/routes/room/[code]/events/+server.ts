import { getRoomService } from '#lib/server/rooms/runtime.js';
import { RoomError } from '#lib/server/rooms/service.js';
import { readCredential } from '#lib/server/rooms/session.js';
import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';

const encoder = new TextEncoder();

export const GET: RequestHandler = async ({ params, cookies, request }) => {
  const code = params.code.toUpperCase();
  const credential = readCredential(cookies, code);
  if (!credential) error(401, 'Brak sesji gracza.');

  let controller: ReadableStreamDefaultController<Uint8Array>;
  let closed = false;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let unwatch: (() => void | Promise<void>) | undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(nextController) {
      controller = nextController;
    },
    cancel() {
      close();
    },
  });

  function send(event: string): void {
    if (!closed) controller.enqueue(encoder.encode(`event: ${event}\ndata: {}\n\n`));
  }

  function close(): void {
    if (closed) return;
    closed = true;
    if (heartbeat) clearInterval(heartbeat);
    request.signal.removeEventListener('abort', close);
    void unwatch?.();
    try {
      controller.close();
    } catch {
      // The client may have cancelled the stream before the abort signal arrived.
    }
  }

  try {
    unwatch = await getRoomService().watchRoom(code, credential, () => send('room-changed'), close);
  } catch (reason) {
    close();
    if (reason instanceof RoomError) {
      error(reason.code === 'UNAUTHORIZED' ? 401 : 404, reason.message);
    }
    throw reason;
  }

  request.signal.addEventListener('abort', close, { once: true });
  heartbeat = setInterval(() => {
    if (!closed) controller.enqueue(encoder.encode(': keepalive\n\n'));
  }, 15_000);
  send('connected');

  return new Response(stream, {
    headers: {
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'content-type': 'text/event-stream; charset=utf-8',
      'x-accel-buffering': 'no',
    },
  });
};
