import { useState } from 'react';
import {
  AlertTriangle,
  BluetoothOff,
  CheckCircle2,
  Pause,
  Play,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import type { DtcRecord, PidCategory, PidSensor } from '../types/obd';
import { formatPidValue, formatSpaceInt, getSparklinePoints } from '../utils/formatters';
import { PidIcon } from './PidIcon';

interface LiveDataViewProps {
  pids: PidSensor[];
  dtcs: DtcRecord[];
  isConnected: boolean;
  isStreaming: boolean;
  baudKbps: number;
  pollingMs: number;
  onToggleStream: () => void;
  onOpenPidSelector: () => void;
  onOpenDtcList: () => void;
  onOpenConnection: () => void;
}

const CATEGORIES: { id: PidCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'motor', label: 'Motor' },
  { id: 'combustible', label: 'Combustible' },
  { id: 'electrico', label: 'Eléctrico' },
];

export function LiveDataView({
  pids,
  dtcs,
  isConnected,
  isStreaming,
  baudKbps,
  pollingMs,
  onToggleStream,
  onOpenPidSelector,
  onOpenDtcList,
  onOpenConnection,
}: LiveDataViewProps) {
  const [activeCategory, setActiveCategory] = useState<PidCategory>('all');

  const enabledPids = pids.filter((p) => p.enabled);
  const filteredPids = enabledPids.filter(
    (p) => activeCategory === 'all' || p.category === activeCategory
  );

  const confirmedDtcs = dtcs.filter((d) => d.status === 'confirmed');
  const leadDtcCode = confirmedDtcs[0]?.code ?? dtcs[0]?.code;

  return (
    <div className="flex flex-col gap-4">
      {/* Page Title & Live Actions */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface">
            Datos en vivo
          </h1>
          <p className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums">
            {isConnected
              ? `CAN ${baudKbps} kbps · Muestreo ${pollingMs} ms${isStreaming ? '' : ' · En pausa'}`
              : 'Adaptador desconectado · Última lectura en memoria'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPidSelector}
            className="inline-flex items-center justify-center gap-1.5 min-h-12 px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-[14px] font-semibold transition-colors duration-100 hover:bg-light-surface-container cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-[17px] h-[17px]" aria-hidden="true" />
            <span>PIDs ({enabledPids.length})</span>
          </button>

          <button
            type="button"
            onClick={onToggleStream}
            disabled={!isConnected}
            className={`inline-flex items-center justify-center gap-1.5 min-h-12 px-4 py-2 rounded-full border font-label text-[14px] font-semibold transition-colors duration-100 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
              isStreaming && isConnected
                ? 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                : 'bg-light-primary text-light-on-primary border-light-primary hover:bg-light-primary-container'
            }`}
          >
            {isStreaming && isConnected ? (
              <>
                <Pause className="w-[17px] h-[17px]" aria-hidden="true" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="w-[17px] h-[17px]" aria-hidden="true" />
                <span>Reanudar</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Disconnected Warning OR Prioritized MIL Alert Strip */}
      {!isConnected ? (
        <button
          type="button"
          onClick={onOpenConnection}
          role="alert"
          className="w-full text-left flex items-center justify-between gap-3 rounded-2xl bg-warning-container border border-warning p-4 text-on-warning-container hover:opacity-95 transition-opacity cursor-pointer"
        >
          <div className="flex items-start gap-3 min-w-0">
            <BluetoothOff className="w-[18px] h-[18px] text-warning shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <span className="font-label text-[14px] font-semibold block">
                Sin conexión ELM327 activa
              </span>
              <span className="font-body text-[14px] block">
                Toca aquí para reconectar el adaptador Bluetooth y reanudar la lectura OBD-II.
              </span>
            </div>
          </div>
          <span className="font-label text-[13px] font-semibold text-warning shrink-0 whitespace-nowrap">
            Conectar →
          </span>
        </button>
      ) : confirmedDtcs.length > 0 ? (
        <button
          type="button"
          onClick={onOpenDtcList}
          role="alert"
          className="w-full text-left flex items-center justify-between gap-3 rounded-2xl bg-light-error-container border border-light-error p-4 text-light-on-error-container hover:opacity-95 transition-opacity cursor-pointer"
        >
          <div className="flex items-start gap-3 min-w-0">
            <AlertTriangle className="w-[18px] h-[18px] text-light-error shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <span className="font-label text-[14px] font-semibold text-light-on-error-container block">
                Testigo MIL activo
              </span>
              <span className="font-body text-[14px] text-light-on-error-container block">
                {confirmedDtcs.length}{' '}
                {confirmedDtcs.length === 1
                  ? 'código DTC confirmado en ECU motor'
                  : 'códigos DTC confirmados en ECU motor'}
              </span>
            </div>
          </div>
          <span className="font-mono text-[12px] font-semibold text-light-error shrink-0 whitespace-nowrap">
            {leadDtcCode}
          </span>
        </button>
      ) : (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl bg-success-container border border-success/40 p-4 text-on-success-container"
        >
          <div className="flex items-center gap-3 min-w-0">
            <CheckCircle2 className="w-[18px] h-[18px] text-success shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <span className="font-label text-[14px] font-semibold block">
                Testigo MIL apagado
              </span>
              <span className="font-body text-[14px] block">
                Sin códigos DTC confirmados en la memoria de la ECU.
              </span>
            </div>
          </div>
          <span className="font-mono text-[12px] font-semibold text-success shrink-0">OK</span>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div
          role="tablist"
          aria-label="Categorías de sensores"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant overflow-x-auto max-w-full"
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live PIDs Grid (1-col mobile matching Stitch, 2-3 cols on desktop) */}
      {filteredPids.length === 0 ? (
        <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
          <p className="font-title text-[18px] font-semibold text-light-on-surface">
            No hay sensores activos en esta categoría
          </p>
          <p className="font-body text-[14px] text-light-on-surface-variant max-w-sm">
            Habilita sensores desde el Selector de PIDs o cambia la categoría de filtro.
          </p>
          <button
            type="button"
            onClick={onOpenPidSelector}
            className="inline-flex items-center gap-1.5 min-h-11 px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Abrir selector de PIDs</span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Lecturas PID en tiempo real"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4"
        >
          {filteredPids.map((pid) => {
            const iconColorClass =
              pid.tone === 'primary'
                ? 'text-light-primary'
                : pid.tone === 'warning'
                ? 'text-warning'
                : 'text-light-secondary';

            const sparkColorClass =
              pid.tone === 'primary'
                ? 'text-light-primary'
                : pid.tone === 'warning'
                ? 'text-warning'
                : 'text-light-secondary';

            const valueColorClass =
              pid.id === '0106' && pid.value > 10 ? 'text-warning' : 'text-light-on-surface';

            const formattedValue = formatPidValue(pid.value, pid.decimals, {
              spaceThousands: pid.formatSpaceThousands,
              showPlusSign: pid.showPlusSign,
            });

            const points = getSparklinePoints(pid.history, 120, 32, 2);

            const dynamicFooterRight =
              pid.id === '010C' && pid.maxObserved !== undefined
                ? `Máx ${formatSpaceInt(pid.maxObserved)}`
                : pid.id === '0106'
                ? pid.value > 10
                  ? 'Revisar'
                  : 'Normal'
                : pid.footerRight;

            return (
              <article
                key={pid.id}
                className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-2"
              >
                <header className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PidIcon icon={pid.icon} className={`w-[18px] h-[18px] shrink-0 ${iconColorClass}`} />
                    <h2 className="font-label text-[14px] leading-5 font-semibold text-light-on-surface truncate">
                      {pid.name}
                    </h2>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {pid.prioritized && (
                      <span
                        title="Muestreo prioritario 50 ms"
                        className="inline-flex items-center gap-0.5 text-light-primary font-mono text-[11px] font-semibold"
                      >
                        <Zap className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>50 ms</span>
                      </span>
                    )}
                    <span className="font-mono text-[12px] leading-4 font-medium text-light-outline">
                      {pid.shortCode}
                    </span>
                  </div>
                </header>

                <div className="flex items-end justify-between gap-3 py-1">
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`font-mono text-[28px] leading-8 font-bold tracking-[-0.5px] tabular-nums ${valueColorClass}`}
                    >
                      {formattedValue}
                    </span>
                    <span className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                      {pid.unit}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 120 32"
                    className={`w-28 h-8 shrink-0 ${sparkColorClass}`}
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={points}
                    />
                  </svg>
                </div>

                {(pid.footerLeft || dynamicFooterRight) && (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                    <span className="font-body text-[12px] leading-4 font-semibold text-light-on-surface-variant truncate">
                      {pid.footerLeft}
                    </span>
                    {dynamicFooterRight && (
                      <span
                        className={`font-mono text-[12px] leading-4 font-semibold tabular-nums shrink-0 ${
                          pid.id === '0106' && pid.value > 10
                            ? 'text-warning'
                            : 'text-light-secondary'
                        }`}
                      >
                        {dynamicFooterRight}
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
