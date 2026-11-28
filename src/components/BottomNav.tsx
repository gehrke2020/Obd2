import { Bluetooth, Gauge, Wrench } from 'lucide-react';
import type { PrimaryTab } from '../types/obd';

interface BottomNavProps {
  activeTab: PrimaryTab;
  confirmedDtcCount: number;
  onSelectTab: (tab: PrimaryTab) => void;
}

export function BottomNav({ activeTab, confirmedDtcCount, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Navegación principal"
      className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant px-3 py-2 grid grid-cols-3 gap-1"
    >
      <button
        type="button"
        onClick={() => onSelectTab('live')}
        aria-current={activeTab === 'live' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[44px] rounded-[12px] transition-colors duration-100 cursor-pointer ${
          activeTab === 'live'
            ? 'bg-light-surface-container-low text-light-primary'
            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
        }`}
      >
        <Gauge className="w-[18px] h-[18px]" strokeWidth={activeTab === 'live' ? 2.4 : 2} aria-hidden="true" />
        <span className="font-label text-[12px] leading-4 font-semibold whitespace-nowrap">
          En vivo
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('dtc')}
        aria-current={activeTab === 'dtc' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[44px] rounded-[12px] transition-colors duration-100 cursor-pointer ${
          activeTab === 'dtc'
            ? 'bg-light-surface-container-low text-light-primary'
            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
        }`}
      >
        <Wrench className="w-[18px] h-[18px]" strokeWidth={activeTab === 'dtc' ? 2.4 : 2} aria-hidden="true" />
        <span className="font-label text-[12px] leading-4 font-semibold whitespace-nowrap tabular-nums">
          Códigos ({confirmedDtcCount})
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('connection')}
        aria-current={activeTab === 'connection' ? 'page' : undefined}
        className={`flex flex-col items-center justify-center gap-1 py-1.5 min-h-[44px] rounded-[12px] transition-colors duration-100 cursor-pointer ${
          activeTab === 'connection'
            ? 'bg-light-surface-container-low text-light-primary'
            : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
        }`}
      >
        <Bluetooth className="w-[18px] h-[18px]" strokeWidth={activeTab === 'connection' ? 2.4 : 2} aria-hidden="true" />
        <span className="font-label text-[12px] leading-4 font-semibold whitespace-nowrap">
          Conexión
        </span>
      </button>
    </nav>
  );
}
