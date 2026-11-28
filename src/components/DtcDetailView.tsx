import { AlertCircle, AlertTriangle, CheckSquare, Gauge, Square, Trash2 } from 'lucide-react';
import type { DtcRecord } from '../types/obd';
import { formatSpaceInt } from '../utils/formatters';

interface DtcDetailViewProps {
  dtc: DtcRecord;
  isConnected: boolean;
  onToggleChecklistItem: (dtcCode: string, itemId: string) => void;
  onOpenLiveData: () => void;
  onRequestClearDtcs: () => void;
}

export function DtcDetailView({
  dtc,
  isConnected,
  onToggleChecklistItem,
  onOpenLiveData,
  onRequestClearDtcs,
}: DtcDetailViewProps) {
  const isConfirmed = dtc.status === 'confirmed';
  const ff = dtc.freezeFrame;

  // Build SVG coordinates for Freeze Frame RPM chart (viewBox 0 0 320 96)
  const minRpm = Math.min(...ff.rpmSeries) - 180;
  const maxRpm = Math.max(...ff.rpmSeries) + 180;
  const range = maxRpm - minRpm || 1;
  const chartPoints = ff.rpmSeries.map((val, idx) => {
    const x = 8 + (idx / (ff.rpmSeries.length - 1)) * 304;
    const y = 76 - ((val - minRpm) / range) * 58;
    return { x, y };
  });
  const polylineString = chartPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const triggerPt = chartPoints[ff.triggerIndex] ?? chartPoints[Math.floor(chartPoints.length / 2)];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left column on desktop: Hero Card + Checklist */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* DTC Hero Card */}
          <article className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-2.5">
            <header className="flex items-center justify-between gap-2">
              <h1
                className={`font-mono text-[32px] leading-9 font-bold tracking-[-0.25px] tabular-nums ${
                  isConfirmed ? 'text-light-error' : 'text-warning'
                }`}
              >
                {dtc.code}
              </h1>
              <span
                role="status"
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-[12px] font-semibold ${
                  isConfirmed
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {isConfirmed ? (
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isConfirmed ? 'Confirmado' : 'Pendiente'}</span>
              </span>
            </header>

            <h2 className="font-title text-[18px] leading-6 font-semibold text-light-on-surface">
              {dtc.title}
            </h2>
            <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
              {dtc.technicalDescription}
            </p>

            <div className="flex items-center justify-between pt-2.5 border-t border-light-outline-variant font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums">
              <span>
                {dtc.module} ({dtc.ecuAddress})
              </span>
              <span>{dtc.distanceOrCycles}</span>
            </div>
          </article>

          {/* Workshop Inspection Checklist */}
          <section
            aria-label="Comprobaciones recomendadas"
            className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
                Comprobaciones de taller
              </h2>
              <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                {dtc.checklist.filter((c) => c.checked).length}/{dtc.checklist.length}
              </span>
            </div>

            <ul className="flex flex-col gap-2 font-body text-[14px] leading-5 text-light-on-surface-variant">
              {dtc.checklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onToggleChecklistItem(dtc.code, item.id)}
                    aria-pressed={item.checked}
                    className="w-full text-left flex items-start gap-2.5 p-2 -mx-2 rounded-xl hover:bg-light-surface-container-low transition-colors duration-100 cursor-pointer min-h-[44px]"
                  >
                    {item.checked ? (
                      <CheckSquare
                        className="w-[18px] h-[18px] text-success shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span className={item.checked ? 'line-through opacity-70' : 'text-light-on-surface'}>
                      {item.text}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right column on desktop: Freeze Frame Chart & Snapshot Grid */}
        <section
          aria-label="Cuadro congelado Freeze Frame"
          className="lg:col-span-7 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface">
              Cuadro congelado
            </h2>
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant">
              Modo 02
            </span>
          </div>

          {/* Freeze Frame Event Graph Card */}
          <article className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <span className="font-label text-[14px] font-semibold text-light-on-surface">
                RPM y disparo de falla
              </span>
              <span className="font-mono text-[12px] font-medium text-light-error tabular-nums">
                Evento t = 0 s
              </span>
            </header>

            <svg
              viewBox="0 0 320 96"
              className="w-full h-28"
              fill="none"
              aria-label="Gráfico de RPM en el momento del fallo"
            >
              <line
                x1="0"
                y1="24"
                x2="320"
                y2="24"
                stroke="#DDC1B3"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1="0"
                y1="56"
                x2="320"
                y2="56"
                stroke="#DDC1B3"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1={triggerPt.x}
                y1="8"
                x2={triggerPt.x}
                y2="88"
                stroke="#BA1A1A"
                strokeWidth="1.5"
                strokeDasharray="3 3"
              />
              <polyline
                stroke="#903F00"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineString}
              />
              <circle
                cx={triggerPt.x}
                cy={triggerPt.y}
                r="5"
                fill="#BA1A1A"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </svg>

            <div className="flex items-center justify-between font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              <span>-4 s</span>
              <span className="text-light-error">
                {formatSpaceInt(ff.rpm)} rpm · Disparo
              </span>
              <span>+4 s</span>
            </div>
          </article>

          {/* Freeze Frame PIDs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 items-stretch">
            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Régimen motor
              </span>
              <span className="font-mono text-[20px] leading-6 font-semibold text-light-on-surface tabular-nums">
                {formatSpaceInt(ff.rpm)} rpm
              </span>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Refrigerante
              </span>
              <span className="font-mono text-[20px] leading-6 font-semibold text-light-on-surface tabular-nums">
                {ff.coolantTemp} °C
              </span>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Carga motor
              </span>
              <span className="font-mono text-[20px] leading-6 font-semibold text-light-on-surface tabular-nums">
                {ff.engineLoad.toFixed(1)} %
              </span>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Presión MAP
              </span>
              <span className="font-mono text-[20px] leading-6 font-semibold text-light-on-surface tabular-nums">
                {ff.mapPressure} kPa
              </span>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                STFT Banco 1
              </span>
              <span
                className={`font-mono text-[20px] leading-6 font-semibold tabular-nums ${
                  ff.stft > 10 ? 'text-warning' : 'text-light-on-surface'
                }`}
              >
                {ff.stft > 0 ? `+${ff.stft.toFixed(1)}` : ff.stft.toFixed(1)} %
              </span>
            </div>

            <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex flex-col gap-1">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Velocidad
              </span>
              <span className="font-mono text-[20px] leading-6 font-semibold text-light-on-surface tabular-nums">
                {ff.speed} km/h
              </span>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenLiveData}
              className="inline-flex items-center justify-center gap-1.5 min-h-12 px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-100 cursor-pointer"
            >
              <Gauge className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Ver en vivo</span>
            </button>

            <button
              type="button"
              onClick={onRequestClearDtcs}
              disabled={!isConnected}
              className="inline-flex items-center justify-center gap-1.5 min-h-12 px-4 py-3 rounded-full bg-light-error-container text-light-on-error-container border border-light-error font-label text-[14px] font-semibold hover:bg-light-error hover:text-light-on-error transition-colors duration-100 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Borrar DTC</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
