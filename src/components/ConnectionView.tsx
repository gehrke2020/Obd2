import { useState, type FormEvent } from 'react';
import { BluetoothSearching, RefreshCw, Send } from 'lucide-react';
import type { AtLogEntry, ElmAdapter } from '../types/obd';

interface ConnectionViewProps {
  adapters: ElmAdapter[];
  activeAdapterId: string;
  isConnected: boolean;
  isScanning: boolean;
  atLogs: AtLogEntry[];
  onScanAdapters: () => void;
  onSelectAdapter: (adapterId: string) => void;
  onResetAtz: () => void;
  onToggleConnection: () => void;
  onSendAtCommand: (cmd: string) => void;
}

const QUICK_COMMANDS = ['ATRV', 'ATI', 'ATDP', '0100', '03'];

export function ConnectionView({
  adapters,
  activeAdapterId,
  isConnected,
  isScanning,
  atLogs,
  onScanAdapters,
  onSelectAdapter,
  onResetAtz,
  onToggleConnection,
  onSendAtCommand,
}: ConnectionViewProps) {
  const [customCmd, setCustomCmd] = useState('');

  const activeAdapter = adapters.find((a) => a.id === activeAdapterId) ?? adapters[0];
  const otherAdapters = adapters.filter((a) => a.id !== activeAdapter.id);

  const handleSubmitCmd = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = customCmd.trim().toUpperCase();
    if (!cleaned || !isConnected) return;
    onSendAtCommand(cleaned);
    setCustomCmd('');
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Page Title & Scan CTA */}
      <section className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface">
            Conexión ELM327
          </h1>
          <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
            Adaptador Bluetooth SPP / BLE
          </p>
        </div>

        <button
          type="button"
          onClick={onScanAdapters}
          disabled={isScanning}
          className="inline-flex items-center justify-center gap-1.5 min-h-12 px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold transition-colors duration-100 hover:bg-light-primary-container disabled:opacity-70 cursor-pointer whitespace-nowrap shrink-0"
        >
          {isScanning ? (
            <RefreshCw className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
          ) : (
            <BluetoothSearching className="w-[18px] h-[18px]" aria-hidden="true" />
          )}
          <span>{isScanning ? 'Buscando...' : 'Buscar'}</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Active Adapter + Paired Devices */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {/* Active Adapter Card */}
          <article className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
            <header className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  role="status"
                  aria-label={isConnected ? 'Enlace Bluetooth activo' : 'Enlace desconectado'}
                  className={`inline-block w-3 h-3 rounded-full shrink-0 ${
                    isConnected ? 'bg-success' : 'bg-light-error'
                  }`}
                />
                <div className="min-w-0">
                  <h2 className="font-title text-[18px] leading-6 font-semibold text-light-on-surface truncate">
                    {activeAdapter.name}
                  </h2>
                  <p className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums">
                    MAC {activeAdapter.mac}
                  </p>
                </div>
              </div>

              <span
                className={`px-3 py-1 rounded-full font-label text-[12px] font-semibold shrink-0 ${
                  isConnected
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                {isConnected ? 'Conectado' : 'Desconectado'}
              </span>
            </header>

            <div className="grid grid-cols-2 gap-2 rounded-xl bg-light-surface-container-low p-3">
              <div>
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant block">
                  Protocolo ECU
                </span>
                <span className="font-mono text-[12px] leading-4 font-medium text-light-on-surface block">
                  {isConnected ? activeAdapter.ecuProtocol : 'Sin enlace ECU'}
                </span>
              </div>
              <div>
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant block">
                  Latencia bus
                </span>
                <span className="font-mono text-[12px] leading-4 font-medium text-light-on-surface tabular-nums block">
                  {isConnected
                    ? `${activeAdapter.latencyMs} ms · ${activeAdapter.baudKbps} kbps`
                    : '—'}
                </span>
              </div>
            </div>

            <footer className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onResetAtz}
                disabled={!isConnected}
                className="inline-flex items-center justify-center min-h-12 px-5 py-2 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-[14px] font-semibold hover:bg-light-surface-container transition-colors duration-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                Reiniciar ATZ
              </button>
              <button
                type="button"
                onClick={onToggleConnection}
                className={`inline-flex items-center justify-center min-h-12 px-5 py-2 rounded-full font-label text-[14px] font-semibold transition-colors duration-100 cursor-pointer whitespace-nowrap ${
                  isConnected
                    ? 'bg-light-error-container text-light-on-error-container hover:bg-light-error hover:text-light-on-error'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                {isConnected ? 'Desconectar' : 'Reconectar'}
              </button>
            </footer>
          </article>

          {/* Paired & Nearby Devices */}
          <section aria-label="Adaptadores emparejados" className="flex flex-col gap-2.5">
            <h2 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
              Otros adaptadores emparejados
            </h2>

            {otherAdapters.map((adapter) => (
              <button
                key={adapter.id}
                type="button"
                onClick={() => onSelectAdapter(adapter.id)}
                className="w-full text-left rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center justify-between gap-3 transition-colors duration-100 hover:bg-light-surface-container cursor-pointer min-h-[68px]"
              >
                <div className="min-w-0">
                  <h3 className="font-title text-[18px] leading-6 font-semibold text-light-on-surface truncate">
                    {adapter.name}
                  </h3>
                  <p className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums">
                    {adapter.mac} · {adapter.transport}
                  </p>
                </div>
                <span className="font-label text-[14px] font-semibold text-light-primary shrink-0">
                  Conectar
                </span>
              </button>
            ))}
          </section>
        </div>

        {/* Right Column: ELM327 AT Initialization Log */}
        <section
          aria-label="Registro de inicialización AT"
          className="lg:col-span-6 flex flex-col gap-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
              Consola de enlace ELM327
            </h2>
            <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
              {atLogs.length} tramas
            </span>
          </div>

          <div className="rounded-2xl bg-light-inverse-surface text-light-inverse-on-surface p-4 font-mono text-[12px] leading-5 flex flex-col gap-1.5 max-h-72 overflow-y-auto">
            {atLogs.map((entry) => (
              <div key={entry.id} className="break-words">
                <span className="text-light-inverse-primary">&gt; {entry.command}</span>
                <span> → {entry.response}</span>
              </div>
            ))}
          </div>

          {/* Interactive Quick AT Command Bar */}
          <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              {QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={!isConnected}
                  onClick={() => onSendAtCommand(cmd)}
                  className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-[12px] font-medium text-light-on-surface hover:bg-light-surface-container disabled:opacity-45 cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmitCmd} className="flex items-center gap-2">
              <input
                type="text"
                value={customCmd}
                onChange={(e) => setCustomCmd(e.target.value)}
                disabled={!isConnected}
                placeholder={isConnected ? 'Enviar comando AT / OBD (ej. ATRV, 010C)' : 'Conecta el adaptador para enviar comandos'}
                aria-label="Comando AT o OBD-II"
                className="flex-1 min-h-11 px-4 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-mono text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!isConnected || !customCmd.trim()}
                aria-label="Enviar comando"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-45 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
