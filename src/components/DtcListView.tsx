import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Info,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type { DtcRecord, DtcStatus } from '../types/obd';

interface DtcListViewProps {
  dtcs: DtcRecord[];
  lastScanTime: string;
  isConnected: boolean;
  isScanning: boolean;
  onScanDtcs: () => void;
  onRequestClearDtcs: () => void;
  onRestoreDemoDtcs: () => void;
  onSelectDtc: (code: string) => void;
}

type DtcFilter = 'all' | DtcStatus;

export function DtcListView({
  dtcs,
  lastScanTime,
  isConnected,
  isScanning,
  onScanDtcs,
  onRequestClearDtcs,
  onRestoreDemoDtcs,
  onSelectDtc,
}: DtcListViewProps) {
  const [filter, setFilter] = useState<DtcFilter>('all');

  const confirmedCount = dtcs.filter((d) => d.status === 'confirmed').length;
  const pendingCount = dtcs.filter((d) => d.status === 'pending').length;

  const filteredDtcs = dtcs.filter((d) => filter === 'all' || d.status === filter);

  return (
    <div className="flex flex-col gap-4">
      {/* Page Title & Actions */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-[22px] leading-7 font-semibold text-light-on-surface">
              Códigos de falla (DTC)
            </h1>
            <p className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums">
              Modo 03 / 07 · Último escaneo {lastScanTime}
            </p>
          </div>
          <span
            role="status"
            aria-label={`${dtcs.length} códigos almacenados`}
            className={`inline-flex items-center justify-center min-w-8 h-8 px-3 rounded-full font-mono text-[14px] font-semibold tabular-nums ${
              dtcs.length > 0
                ? 'bg-light-error text-light-on-error'
                : 'bg-success-container text-on-success-container'
            }`}
          >
            {dtcs.length}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          <button
            type="button"
            onClick={onScanDtcs}
            disabled={!isConnected || isScanning}
            className="inline-flex items-center justify-center gap-1.5 min-h-12 px-5 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold transition-colors duration-100 hover:bg-light-primary-container disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            {isScanning ? (
              <RefreshCw className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <Search className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
            <span>{isScanning ? 'Escaneando ECU...' : 'Leer códigos'}</span>
          </button>

          <button
            type="button"
            onClick={onRequestClearDtcs}
            disabled={!isConnected || dtcs.length === 0}
            className="inline-flex items-center justify-center gap-1.5 min-h-12 px-5 py-3 rounded-full bg-light-error-container text-light-on-error-container border border-light-error font-label text-[14px] font-semibold transition-colors duration-100 hover:bg-light-error hover:text-light-on-error disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Borrar DTC</span>
          </button>
        </div>
      </section>

      {/* MIL & Readiness Summary */}
      <div
        role="alert"
        className="flex items-start gap-3 rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 text-light-on-surface"
      >
        <Info className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <span className="font-label text-[14px] font-semibold text-light-on-surface block">
            {dtcs.length > 0
              ? `${confirmedCount} ${confirmedCount === 1 ? 'confirmado' : 'confirmados'} · ${pendingCount} ${pendingCount === 1 ? 'pendiente' : 'pendientes'}`
              : '0 códigos almacenados · Monitores reiniciados'}
          </span>
          <span className="font-body text-[14px] leading-5 text-light-on-surface-variant block">
            {dtcs.length > 0
              ? 'Borrar los DTC apaga el testigo MIL y reinicia los monitores de emisiones.'
              : 'Memoria de averías limpia. Realiza un ciclo de conducción completo para validar monitores.'}
          </span>
        </div>
      </div>

      {/* DTC Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Estado de códigos DTC"
        className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant self-start overflow-x-auto max-w-full"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          tabIndex={filter === 'all' ? 0 : -1}
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
            filter === 'all'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:bg-light-surface-container'
          }`}
        >
          Todos ({dtcs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'confirmed'}
          tabIndex={filter === 'confirmed' ? 0 : -1}
          onClick={() => setFilter('confirmed')}
          className={`px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
            filter === 'confirmed'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:bg-light-surface-container'
          }`}
        >
          Confirmados ({confirmedCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'pending'}
          tabIndex={filter === 'pending' ? 0 : -1}
          onClick={() => setFilter('pending')}
          className={`px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
            filter === 'pending'
              ? 'bg-light-primary text-light-on-primary'
              : 'text-light-on-surface-variant hover:bg-light-surface-container'
          }`}
        >
          Pendientes ({pendingCount})
        </button>
      </div>

      {/* DTC List */}
      {filteredDtcs.length === 0 ? (
        <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center flex flex-col items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-success" aria-hidden="true" />
          <div>
            <h2 className="font-title text-[18px] font-semibold text-light-on-surface">
              {dtcs.length === 0
                ? 'Sin códigos de falla en ECU'
                : 'No hay códigos en esta categoría'}
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant mt-1">
              {dtcs.length === 0
                ? 'Los códigos confirmados y pendientes fueron borrados mediante Modo 04.'
                : 'Cambia el filtro superior para revisar otros códigos.'}
            </p>
          </div>
          {dtcs.length === 0 && (
            <button
              type="button"
              onClick={onRestoreDemoDtcs}
              className="inline-flex items-center gap-1.5 min-h-11 px-5 py-2 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-[14px] font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Simular lectura con fallos (Modo 03/07)</span>
            </button>
          )}
        </div>
      ) : (
        <section
          aria-label="Listado de códigos de falla"
          className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4"
        >
          {filteredDtcs.map((dtc) => {
            const isConfirmed = dtc.status === 'confirmed';
            return (
              <article
                key={dtc.code}
                onClick={() => onSelectDtc(dtc.code)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDtc(dtc.code);
                  }
                }}
                role="button"
                tabIndex={0}
                className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col justify-between gap-2.5 hover:border-light-primary hover:bg-light-surface-container-low/40 transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <div className="flex flex-col gap-2">
                  <header className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-[20px] leading-6 font-semibold tracking-[-0.25px] ${
                          isConfirmed ? 'text-light-error' : 'text-warning'
                        }`}
                      >
                        {dtc.code}
                      </span>
                      <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                        {dtc.module}
                      </span>
                    </div>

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

                  <div>
                    <h2 className="font-title text-[18px] leading-6 font-semibold text-light-on-surface">
                      {dtc.title}
                    </h2>
                    <p className="font-body text-[14px] leading-5 text-light-on-surface-variant mt-1">
                      {dtc.shortDescription}
                    </p>
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-2.5 border-t border-light-outline-variant">
                  <span className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums">
                    {dtc.summaryFreeze}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] leading-4 font-medium text-light-primary">
                    <span>{dtc.mode} · Freeze</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
