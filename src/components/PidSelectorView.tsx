import { useState } from 'react';
import { Check, Search, Zap } from 'lucide-react';
import type { PidCategory, PidSensor } from '../types/obd';

interface PidSelectorViewProps {
  pids: PidSensor[];
  onTogglePidEnabled: (pidId: string) => void;
  onTogglePidPriority: (pidId: string) => void;
  onApply: () => void;
}

const CATEGORIES: { id: PidCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'motor', label: 'Motor' },
  { id: 'combustible', label: 'Combustible' },
  { id: 'electrico', label: 'Eléctrico' },
];

export function PidSelectorView({
  pids,
  onTogglePidEnabled,
  onTogglePidPriority,
  onApply,
}: PidSelectorViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<PidCategory>('all');

  const query = searchQuery.trim().toLowerCase();
  const filtered = pids.filter((pid) => {
    const catMatch = selectedCat === 'all' || pid.category === selectedCat;
    const textMatch =
      !query ||
      pid.searchKeywords.includes(query) ||
      pid.id.toLowerCase().includes(query) ||
      pid.shortName.toLowerCase().includes(query);
    return catMatch && textMatch;
  });

  const prioritizedCount = pids.filter((p) => p.enabled && p.prioritized).length;
  const standardCount = pids.filter((p) => p.enabled && !p.prioritized).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Polling Budget Info Banner */}
      <div
        role="status"
        className="flex items-start gap-3 rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-4 text-light-on-surface"
      >
        <Zap className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <span className="font-label text-[14px] font-semibold text-light-on-surface block">
            Frecuencia priorizada activa
          </span>
          <span className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant tabular-nums block">
            Prioritario: 50 ms ({prioritizedCount}) · Estándar: 220 ms ({standardCount})
          </span>
        </div>
      </div>

      {/* Search & Category Filter */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar PID o sensor (ej. 0C, RPM, lambda)"
            aria-label="Buscar PID o sensor"
            className="w-full min-h-12 pl-11 pr-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <div
          role="tablist"
          aria-label="Categorías de PIDs"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant self-start overflow-x-auto max-w-full"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setSelectedCat(cat.id)}
                className={`px-3.5 py-2 rounded-full font-label text-[12px] leading-4 font-semibold transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer ${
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
      </section>

      {/* PID List with Priority Toggle */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-8 text-center">
          <p className="font-title text-[16px] font-semibold text-light-on-surface">
            Sin coincidencias para "{searchQuery}"
          </p>
          <p className="font-body text-[14px] text-light-on-surface-variant mt-1">
            Prueba buscando por código hexadecimal (010C, 0105, 0114) o nombre de sensor.
          </p>
        </div>
      ) : (
        <section
          aria-label="Lista de sensores PID disponibles"
          className="grid grid-cols-1 md:grid-cols-2 gap-2.5"
        >
          {filtered.map((pid) => {
            const isPrioritized = pid.enabled && pid.prioritized;
            return (
              <article
                key={pid.id}
                className={`rounded-2xl bg-light-surface-container-lowest border p-3.5 flex items-center justify-between gap-2 transition-colors duration-100 ${
                  isPrioritized ? 'border-light-primary' : 'border-light-outline-variant'
                }`}
              >
                <label className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={pid.enabled}
                    onChange={() => onTogglePidEnabled(pid.id)}
                    className="w-5 h-5 rounded-[6px] text-light-primary border-light-outline focus:ring-light-primary accent-light-primary shrink-0 cursor-pointer"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono text-[12px] leading-4 font-semibold ${
                          isPrioritized ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {pid.id}
                      </span>
                      {!pid.enabled ? (
                        <span className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant">
                          · Inactivo
                        </span>
                      ) : isPrioritized ? (
                        <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-[12px] leading-4 font-semibold">
                          50 ms
                        </span>
                      ) : (
                        <span className="font-mono text-[12px] leading-4 font-medium text-light-on-surface-variant">
                          · 220 ms
                        </span>
                      )}
                    </div>
                    <span className="font-title text-[17px] leading-6 font-semibold text-light-on-surface block truncate">
                      {pid.shortName}
                    </span>
                  </div>
                </label>

                <button
                  type="button"
                  onClick={() => onTogglePidPriority(pid.id)}
                  aria-label={`Priorizar PID ${pid.id}`}
                  aria-pressed={isPrioritized}
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-full transition-colors duration-100 shrink-0 cursor-pointer ${
                    isPrioritized
                      ? 'bg-light-primary text-light-on-primary'
                      : pid.enabled
                      ? 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <Zap
                    className={`w-[18px] h-[18px] ${isPrioritized ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </article>
            );
          })}
        </section>
      )}

      {/* Apply CTA */}
      <div className="pt-1 flex justify-end">
        <button
          type="button"
          onClick={onApply}
          className="w-full md:w-auto inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-100 cursor-pointer"
        >
          <Check className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Aplicar a Datos en vivo</span>
        </button>
      </div>
    </div>
  );
}
