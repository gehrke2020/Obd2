import {
  ArrowLeft,
  Bluetooth,
  BluetoothConnected,
  BluetoothOff,
  Car,
  Check,
  Copy,
  Gauge,
  Wrench,
} from 'lucide-react';
import type { PrimaryTab, ScreenRoute } from '../types/obd';

interface AppHeaderProps {
  route: ScreenRoute;
  vehicleModel: string;
  isConnected: boolean;
  voltage: number;
  confirmedDtcCount: number;
  activePidCount: number;
  totalPidCount: number;
  copiedReport: boolean;
  onNavigateTab: (tab: PrimaryTab) => void;
  onBack: () => void;
  onCopyDtcReport: () => void;
}

export function AppHeader({
  route,
  vehicleModel,
  isConnected,
  voltage,
  confirmedDtcCount,
  activePidCount,
  totalPidCount,
  copiedReport,
  onNavigateTab,
  onBack,
  onCopyDtcReport,
}: AppHeaderProps) {
  const isSubView = route.view === 'pid-selector' || route.view === 'dtc-detail';

  const activeTab: PrimaryTab =
    route.view === 'live' || route.view === 'pid-selector'
      ? 'live'
      : route.view === 'dtc' || route.view === 'dtc-detail'
      ? 'dtc'
      : 'connection';

  if (isSubView) {
    const title =
      route.view === 'pid-selector'
        ? 'Selector de PIDs'
        : `Detalle DTC · ${route.dtcCode}`;
    const subtitle =
      route.view === 'pid-selector'
        ? 'Prioridad de muestreo ELM327'
        : `${vehicleModel} · Modo 02`;

    return (
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant px-4 lg:px-8 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label={
                route.view === 'pid-selector'
                  ? 'Volver a datos en vivo'
                  : 'Volver a códigos de falla'
              }
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-100 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <span className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface block truncate">
                {title}
              </span>
              <span className="font-body text-[12px] leading-4 font-semibold text-light-on-surface-variant block truncate">
                {subtitle}
              </span>
            </div>
          </div>

          {route.view === 'pid-selector' ? (
            <span
              role="status"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-success-container text-on-success-container font-mono text-[12px] leading-4 font-semibold tabular-nums shrink-0 whitespace-nowrap"
            >
              {activePidCount}/{totalPidCount} activos
            </span>
          ) : (
            <button
              type="button"
              onClick={onCopyDtcReport}
              aria-label="Copiar informe DTC"
              className="inline-flex items-center justify-center gap-1.5 min-w-10 h-10 px-3 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-100 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {copiedReport ? (
                <>
                  <Check className="w-[18px] h-[18px] text-success" aria-hidden="true" />
                  <span className="font-label text-[12px] font-semibold text-success whitespace-nowrap">
                    Copiado
                  </span>
                </>
              ) : (
                <Copy className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant px-4 lg:px-8 py-3">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[10px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Car className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="font-headline text-[18px] font-semibold text-light-on-surface block leading-tight">
              TallerOBD
            </span>
            <span className="font-body text-[12px] leading-4 font-semibold text-light-on-surface-variant block truncate">
              {vehicleModel}
            </span>
          </div>
        </div>

        {/* Desktop 3-Tab Navigation (hidden on mobile where bottom nav is active) */}
        <nav aria-label="Navegación principal escritorio" className="hidden md:flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant">
          <button
            type="button"
            onClick={() => onNavigateTab('live')}
            aria-current={activeTab === 'live' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-[13px] font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'live'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container'
            }`}
          >
            <Gauge className="w-4 h-4" aria-hidden="true" />
            <span>En vivo</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('dtc')}
            aria-current={activeTab === 'dtc' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-[13px] font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'dtc'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container'
            }`}
          >
            <Wrench className="w-4 h-4" aria-hidden="true" />
            <span>Códigos ({confirmedDtcCount})</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('connection')}
            aria-current={activeTab === 'connection' ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-label text-[13px] font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'connection'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container'
            }`}
          >
            <Bluetooth className="w-4 h-4" aria-hidden="true" />
            <span>Conexión</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={() => onNavigateTab('connection')}
          role="status"
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label shrink-0 transition-colors duration-100 cursor-pointer whitespace-nowrap ${
            isConnected
              ? 'bg-success-container text-on-success-container hover:opacity-90'
              : 'bg-light-error-container text-light-on-error-container hover:opacity-90'
          }`}
        >
          {isConnected ? (
            <BluetoothConnected className="w-4 h-4" aria-hidden="true" />
          ) : (
            <BluetoothOff className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="font-mono text-[12px] leading-4 font-semibold tabular-nums">
            {isConnected ? `ELM327 · ${voltage.toFixed(1)} V` : 'Sin enlace'}
          </span>
        </button>
      </div>
    </header>
  );
}
