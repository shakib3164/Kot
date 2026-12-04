import type { AddressInfo } from 'node:net';
import type { ClientToServerEvents, ServerToClientEvents } from '@kot/shared';
import { io as createClient, type Socket } from 'socket.io-client';
import { afterEach, describe, expect, it } from 'vitest';
import { createKotServer } from '../index';

type TestClient = Socket<ServerToClientEvents, ClientToServerEvents>;

describe('HTTP + Socket.IO server integration', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      if (fn) await fn();
    }
  });

  async function bootServer() {
    const server = createKotServer();
    await new Promise<void>((resolve) => {
      server.httpServer.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.httpServer.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;
    cleanups.push(() => server.close());
    return { server, baseUrl };
  }

  function connectClient(baseUrl: string): Promise<TestClient> {
    return new Promise((resolve, reject) => {
      const client: TestClient = createClient(baseUrl, {
        transports: ['websocket'],
        forceNew: true,
      });
      cleanups.push(async () => {
        client.disconnect();
      });
      client.on('connect', () => resolve(client));
      client.on('connect_error', reject);
    });
  }

  it('serves /health and handles create, join, clock:ping, startMatch, and invalid payloads', async () => {
    const { baseUrl } = await bootServer();
    const healthRes = await fetch(`${baseUrl}/health`);
    expect(healthRes.status).toBe(200);
    const healthJson = (await healthRes.json()) as { status: string; activeRooms: number };
    expect(healthJson.status).toBe('ok');

    const host = await connectClient(baseUrl);
    const guest = await connectClient(baseUrl);

    // Invalid payload emits room:error without crashing
    const errPromise = new Promise<string>((resolve) => {
      guest.once('room:error', (e) => resolve(e.code));
    });
    guest.emit('room:create', { playerName: '   ', lang: 'en' }, () => {});
    expect(await errPromise).toBe('INVALID_PAYLOAD');

    // Create room -> creator MUST receive room:state immediately
    const hostRoomStatePromise = new Promise<{ roomCode: string }>((resolve) => {
      host.once('room:state', resolve);
    });
    const created = await new Promise<{ ok: boolean; roomCode?: string }>((resolve) => {
      host.emit('room:create', { playerName: 'Shakib', lang: 'en' }, resolve);
    });
    expect(created.ok).toBe(true);
    const roomCode = created.roomCode!;
    expect((await hostRoomStatePromise).roomCode).toBe(roomCode);

    // Join room -> joiner MUST receive room:state immediately
    const guestRoomStatePromise = new Promise<{ roomCode: string; players: readonly unknown[] }>(
      (resolve) => {
        guest.once('room:state', resolve);
      },
    );
    const joined = await new Promise<{ ok: boolean; sessionToken?: string }>((resolve) => {
      guest.emit('room:join', { roomCode, playerName: 'Rafi', lang: 'bn' }, resolve);
    });
    expect(joined.ok).toBe(true);
    expect((await guestRoomStatePromise).players).toHaveLength(2);

    // Clock ping
    const pong = await new Promise<{ clientSentMs: number; serverNowMs: number }>((resolve) => {
      guest.emit('clock:ping', { clientSentMs: 12345 }, resolve);
    });
    expect(pong.clientSentMs).toBe(12345);
    expect(pong.serverNowMs).toBeGreaterThan(0);

    // Start match -> verifies WRITING stateEndsAtMs is stripped (null)
    const snapPromise = new Promise<{ teacher: { state: string; stateEndsAtMs: number | null } }>(
      (resolve) => {
        host.once('match:snapshot', resolve);
      },
    );
    const started = await new Promise<{ ok: boolean }>((resolve) => {
      host.emit('room:startMatch', {}, resolve);
    });
    expect(started.ok).toBe(true);
    const snap = await snapPromise;
    expect(snap.teacher.state).toBe('WRITING');
    expect(snap.teacher.stateEndsAtMs).toBeNull();

    // Charge start & cancel round-trip
    host.emit('throw:chargeStart', { clientSentMs: Date.now() });
    host.emit('throw:chargeCancel', { clientSentMs: Date.now() });

    // Reconnect within 30s grace using sessionToken
    guest.disconnect();
    const guestReconnected = await connectClient(baseUrl);
    const rejoin = await new Promise<{ ok: boolean }>((resolve) => {
      guestReconnected.emit(
        'room:join',
        { roomCode, playerName: 'Rafi', lang: 'bn', sessionToken: joined.sessionToken },
        resolve,
      );
    });
    expect(rejoin.ok).toBe(true);
  });
});
