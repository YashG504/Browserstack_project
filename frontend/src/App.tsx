import { useCallback, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { apiClient, ApiError } from './lib/api';
import { createSocket } from './lib/socket';

interface HealthResponse {
  success: boolean;
  status: string;
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  database: 'connected' | 'disconnected' | 'disabled';
}

interface PongPayload {
  receivedAt: string;
  payload: unknown;
}

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [socketConnected, setSocketConnected] = useState<boolean>(false);
  const [lastPong, setLastPong] = useState<PongPayload | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const data = await apiClient.get<HealthResponse>('/api/health');
      setHealth(data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to reach backend API';
      setApiError(message);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHealth();

    const socket = createSocket();
    socketRef.current = socket;

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));
    socket.on('pong', (data: PongPayload) => setLastPong(data));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [fetchHealth]);

  const sendPing = () => {
    socketRef.current?.emit('ping', { sentAt: new Date().toISOString() });
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Full-Stack Starter
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              BrowserStack Interview Environment
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
              socketConnected
                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                socketConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            Socket.IO: {socketConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>

        <section className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">Backend Health (/api/health)</h2>
            <button
              type="button"
              onClick={() => void fetchHealth()}
              disabled={loading}
              className="rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
            >
              {loading ? 'Checking...' : 'Refresh'}
            </button>
          </div>

          {apiError && (
            <p className="mt-3 rounded-lg bg-rose-500/10 p-3 text-sm text-rose-300 ring-1 ring-rose-500/30">
              Error: {apiError}
            </p>
          )}

          {health && (
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-lg bg-slate-900 p-3">
                <dt className="text-xs text-slate-400">Status</dt>
                <dd className="mt-1 font-medium text-emerald-400">{health.status}</dd>
              </div>
              <div className="rounded-lg bg-slate-900 p-3">
                <dt className="text-xs text-slate-400">Environment</dt>
                <dd className="mt-1 font-medium text-slate-100">{health.environment}</dd>
              </div>
              <div className="rounded-lg bg-slate-900 p-3">
                <dt className="text-xs text-slate-400">MongoDB</dt>
                <dd className="mt-1 font-medium text-slate-100">{health.database}</dd>
              </div>
            </dl>
          )}
        </section>

        <section className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-200">Socket.IO Verification</h2>
            <button
              type="button"
              onClick={sendPing}
              disabled={!socketConnected}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:bg-slate-700 disabled:opacity-50"
            >
              Send Ping
            </button>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            {lastPong
              ? `Last pong received at ${lastPong.receivedAt}`
              : 'Click "Send Ping" to test real-time Socket.IO roundtrip.'}
          </p>
        </section>
      </div>
    </main>
  );
}
