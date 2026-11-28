/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { ConfirmClearModal } from './components/ConfirmClearModal';
import { ConnectionView } from './components/ConnectionView';
import { DtcDetailView } from './components/DtcDetailView';
import { DtcListView } from './components/DtcListView';
import { LiveDataView } from './components/LiveDataView';
import { PidSelectorView } from './components/PidSelectorView';
import {
  INITIAL_ADAPTERS,
  INITIAL_AT_LOGS,
  INITIAL_DTCS,
  INITIAL_PIDS,
  VEHICLE_INFO,
} from './data/obdDefaults';
import type { AtLogEntry, DtcRecord, ElmAdapter, PidSensor, PrimaryTab, ScreenRoute } from './types/obd';

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [route, setRoute] = useState<ScreenRoute>({ view: 'live' });
  const [pids, setPids] = useState<PidSensor[]>(INITIAL_PIDS);
  const [dtcs, setDtcs] = useState<DtcRecord[]>(INITIAL_DTCS);
  const [adapters, setAdapters] = useState<ElmAdapter[]>(INITIAL_ADAPTERS);
  const [activeAdapterId, setActiveAdapterId] = useState<string>(INITIAL_ADAPTERS[0].id);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [isScanningBt, setIsScanningBt] = useState<boolean>(false);
  const [isScanningDtc, setIsScanningDtc] = useState<boolean>(false);
  const [lastScanTime, setLastScanTime] = useState<string>('12:58');
  const [atLogs, setAtLogs] = useState<AtLogEntry[]>(INITIAL_AT_LOGS);
  const [clearModalOpen, setClearModalOpen] = useState<boolean>(false);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const tickRef = useRef<number>(0);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const appendAtLog = useCallback((command: string, response: string) => {
    setAtLogs((prev) => [
      ...prev.slice(-18),
      {
        id: `at-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        command,
        response,
      },
    ]);
  }, []);

  // Live telemetry simulation when connected & streaming
  useEffect(() => {
    if (!isConnected || !isStreaming) return;

    const interval = window.setInterval(() => {
      tickRef.current += 1;
      const t = tickRef.current;

      setPids((prevPids) => {
        const rpmBase = 2180 + Math.sin(t * 0.45) * 240 + (Math.random() - 0.5) * 90;
        const clampedRpm = Math.round(Math.max(760, Math.min(3450, rpmBase)));

        return prevPids.map((pid) => {
          if (!pid.enabled) return pid;

          let nextValue = pid.value;
          switch (pid.id) {
            case '010C': {
              nextValue = clampedRpm;
              break;
            }
            case '0105': {
              const drift = Math.sin(t * 0.08) * 0.4;
              nextValue = Math.round(Math.max(87, Math.min(96, 91 + drift)));
              break;
            }
            case '0104': {
              const load = 34.5 + Math.sin(t * 0.45) * 7.5 + (Math.random() - 0.5) * 2.4;
              nextValue = Number(Math.max(18, Math.min(68, load)).toFixed(1));
              break;
            }
            case '0106': {
              const stft = 11.7 + Math.sin(t * 0.25) * 1.4 + (Math.random() - 0.5) * 0.6;
              nextValue = Number(Math.max(7.5, Math.min(14.8, stft)).toFixed(1));
              break;
            }
            case '010B': {
              const map = 38 + Math.sin(t * 0.45) * 8 + (Math.random() - 0.5) * 2;
              nextValue = Math.round(Math.max(28, Math.min(72, map)));
              break;
            }
            case '0142': {
              const volt = 14.1 + (Math.random() - 0.5) * 0.14;
              nextValue = Number(Math.max(13.8, Math.min(14.3, volt)).toFixed(1));
              break;
            }
            case '0114': {
              const lambda = 0.48 + Math.sin(t * 1.1) * 0.34 + (Math.random() - 0.5) * 0.06;
              nextValue = Number(Math.max(0.1, Math.min(0.9, lambda)).toFixed(2));
              break;
            }
            case '010E': {
              const timing = 14.5 + Math.sin(t * 0.4) * 3.2 + (Math.random() - 0.5) * 0.8;
              nextValue = Number(Math.max(7.5, Math.min(25, timing)).toFixed(1));
              break;
            }
            default:
              break;
          }

          const nextHistory = [...pid.history.slice(-11), nextValue];
          const nextMaxObserved =
            pid.maxObserved !== undefined ? Math.max(pid.maxObserved, nextValue) : undefined;

          return {
            ...pid,
            value: nextValue,
            history: nextHistory,
            maxObserved: nextMaxObserved,
          };
        });
      });
    }, 900);

    return () => window.clearInterval(interval);
  }, [isConnected, isStreaming]);

  const activeAdapter = useMemo(
    () => adapters.find((a) => a.id === activeAdapterId) ?? adapters[0],
    [adapters, activeAdapterId]
  );

  const voltagePid = pids.find((p) => p.id === '0142');
  const currentVoltage = voltagePid?.value ?? 14.1;

  const confirmedDtcCount = useMemo(
    () => dtcs.filter((d) => d.status === 'confirmed').length,
    [dtcs]
  );

  const activePidCount = useMemo(() => pids.filter((p) => p.enabled).length, [pids]);

  const effectivePollingMs = useMemo(() => {
    const enabled = pids.filter((p) => p.enabled);
    if (enabled.length === 0) return 220;
    const hasPriority = enabled.some((p) => p.prioritized);
    return hasPriority ? 120 : 220;
  }, [pids]);

  const activeTab: PrimaryTab =
    route.view === 'live' || route.view === 'pid-selector'
      ? 'live'
      : route.view === 'dtc' || route.view === 'dtc-detail'
      ? 'dtc'
      : 'connection';

  const handleNavigateTab = useCallback((tab: PrimaryTab) => {
    if (tab === 'live') setRoute({ view: 'live' });
    else if (tab === 'dtc') setRoute({ view: 'dtc' });
    else setRoute({ view: 'connection' });
  }, []);

  const handleBack = useCallback(() => {
    if (route.view === 'pid-selector') setRoute({ view: 'live' });
    else if (route.view === 'dtc-detail') setRoute({ view: 'dtc' });
  }, [route.view]);

  const handleTogglePidEnabled = useCallback((pidId: string) => {
    setPids((prev) =>
      prev.map((p) => (p.id === pidId ? { ...p, enabled: !p.enabled } : p))
    );
  }, []);

  const handleTogglePidPriority = useCallback((pidId: string) => {
    setPids((prev) =>
      prev.map((p) => {
        if (p.id !== pidId) return p;
        const nextPrioritized = !p.prioritized;
        return {
          ...p,
          prioritized: nextPrioritized,
          enabled: nextPrioritized ? true : p.enabled,
        };
      })
    );
  }, []);

  const handleScanDtcs = useCallback(() => {
    if (!isConnected || isScanningDtc) return;
    setIsScanningDtc(true);
    appendAtLog('03', dtcs.some((d) => d.status === 'confirmed') ? '43 02 03 00 01 71' : '43 00');
    window.setTimeout(() => {
      setLastScanTime(getCurrentTimeHHMM());
      setIsScanningDtc(false);
      showToast(
        dtcs.length > 0
          ? `Lectura completada: ${dtcs.length} códigos en ECU`
          : 'Lectura completada: 0 códigos almacenados'
      );
    }, 700);
  }, [appendAtLog, dtcs, isConnected, isScanningDtc, showToast]);

  const handleConfirmClearDtcs = useCallback(() => {
    setClearModalOpen(false);
    setDtcs([]);
    appendAtLog('04', '44 (DTCs borrados · MIL OFF)');
    setLastScanTime(getCurrentTimeHHMM());
    if (route.view === 'dtc-detail') {
      setRoute({ view: 'dtc' });
    }
    showToast('Códigos DTC borrados (Modo 04)');
  }, [appendAtLog, route.view, showToast]);

  const handleRestoreDemoDtcs = useCallback(() => {
    setDtcs(INITIAL_DTCS);
    setLastScanTime(getCurrentTimeHHMM());
    appendAtLog('03 / 07', '43 02 03 00 01 71 · 47 01 04 20');
    showToast('Lectura ECU: 2 confirmados, 1 pendiente');
  }, [appendAtLog, showToast]);

  const handleToggleChecklistItem = useCallback((dtcCode: string, itemId: string) => {
    setDtcs((prev) =>
      prev.map((d) =>
        d.code !== dtcCode
          ? d
          : {
              ...d,
              checklist: d.checklist.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
      )
    );
  }, []);

  const handleCopyDtcReport = useCallback(() => {
    if (route.view !== 'dtc-detail') return;
    const dtc = dtcs.find((d) => d.code === route.dtcCode);
    if (!dtc) return;

    const ff = dtc.freezeFrame;
    const report = [
      `TallerOBD — Informe DTC ${dtc.code}`,
      `Vehículo: ${VEHICLE_INFO.model}`,
      `Estado: ${dtc.status === 'confirmed' ? 'Confirmado (Modo 03)' : 'Pendiente (Modo 07)'}`,
      `Módulo: ${dtc.module} (${dtc.ecuAddress})`,
      `Descripción: ${dtc.title}`,
      `Cuadro congelado (Modo 02): RPM ${ff.rpm} rpm | Refrigerante ${ff.coolantTemp} °C | Carga ${ff.engineLoad}% | MAP ${ff.mapPressure} kPa | STFT ${ff.stft > 0 ? `+${ff.stft}` : ff.stft}% | Velocidad ${ff.speed} km/h`,
    ].join('\n');

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(report).catch(() => {});
    }
    setCopiedReport(true);
    showToast(`Informe ${dtc.code} copiado`);
    window.setTimeout(() => setCopiedReport(false), 2000);
  }, [dtcs, route, showToast]);

  const handleScanAdapters = useCallback(() => {
    if (isScanningBt) return;
    setIsScanningBt(true);
    appendAtLog('AT+BTINQ', 'Escaneando dispositivos SPP / BLE cercanos...');
    window.setTimeout(() => {
      setAdapters((prev) => {
        const hasVgateMini = prev.some((a) => a.id === 'vgate-fd');
        if (hasVgateMini) return prev;
        return [
          ...prev,
          {
            id: 'vgate-fd',
            name: 'Vgate vLinker FD+',
            mac: '4C:24:98:1E:B0:42',
            transport: 'BLE',
            ecuProtocol: 'ISO 15765-4 CAN',
            latencyMs: 14,
            baudKbps: 500,
            firmware: 'vLinker v2.2.8',
          },
        ];
      });
      setIsScanningBt(false);
      appendAtLog('AT+BTINQ', 'OK (3 adaptadores disponibles)');
      showToast('Búsqueda Bluetooth finalizada');
    }, 900);
  }, [appendAtLog, isScanningBt, showToast]);

  const handleSelectAdapter = useCallback(
    (adapterId: string) => {
      const target = adapters.find((a) => a.id === adapterId);
      if (!target) return;
      setActiveAdapterId(adapterId);
      setIsConnected(true);
      setIsStreaming(true);
      setAtLogs([
        { id: `at-sw-1-${Date.now()}`, command: 'ATZ', response: target.firmware },
        { id: `at-sw-2-${Date.now()}`, command: 'ATE0', response: 'OK' },
        {
          id: `at-sw-3-${Date.now()}`,
          command: 'ATSP0',
          response: `AUTO (${target.ecuProtocol} 11/${target.baudKbps})`,
        },
        { id: `at-sw-4-${Date.now()}`, command: '0100', response: '41 00 BE 3E B8 13' },
      ]);
      showToast(`Conectado a ${target.name}`);
    },
    [adapters, showToast]
  );

  const handleResetAtz = useCallback(() => {
    if (!isConnected) return;
    appendAtLog('ATZ', activeAdapter.firmware);
    appendAtLog('ATE0', 'OK');
    appendAtLog('ATSP0', `AUTO (${activeAdapter.ecuProtocol} 11/${activeAdapter.baudKbps})`);
    showToast('Adaptador ELM327 reiniciado (ATZ)');
  }, [activeAdapter, appendAtLog, isConnected, showToast]);

  const handleToggleConnection = useCallback(() => {
    if (isConnected) {
      setIsConnected(false);
      setIsStreaming(false);
      appendAtLog('ATPC', 'Enlace Bluetooth cerrado');
      showToast('Adaptador desconectado');
    } else {
      setIsConnected(true);
      setIsStreaming(true);
      appendAtLog('ATZ', activeAdapter.firmware);
      appendAtLog('0100', '41 00 BE 3E B8 13');
      showToast(`Reconectado a ${activeAdapter.name}`);
    }
  }, [activeAdapter, appendAtLog, isConnected, showToast]);

  const handleSendAtCommand = useCallback(
    (cmd: string) => {
      if (!isConnected) return;
      let response = 'OK';
      switch (cmd) {
        case 'ATZ':
          response = activeAdapter.firmware;
          break;
        case 'ATI':
          response = activeAdapter.firmware;
          break;
        case 'ATRV':
          response = `${currentVoltage.toFixed(1)}V`;
          break;
        case 'ATDP':
          response = `AUTO, ${activeAdapter.ecuProtocol} (11 bit, ${activeAdapter.baudKbps} kbaud)`;
          break;
        case '0100':
          response = '41 00 BE 3E B8 13';
          break;
        case '010C': {
          const rpm = pids.find((p) => p.id === '010C')?.value ?? 2180;
          const raw = Math.round(rpm * 4);
          const a = ((raw >> 8) & 0xff).toString(16).toUpperCase().padStart(2, '0');
          const b = (raw & 0xff).toString(16).toUpperCase().padStart(2, '0');
          response = `41 0C ${a} ${b}`;
          break;
        }
        case '03':
          response =
            confirmedDtcCount > 0 ? '43 02 03 00 01 71' : '43 00';
          break;
        default:
          response = cmd.startsWith('AT') ? 'OK' : 'NO DATA';
          break;
      }
      appendAtLog(cmd, response);
    },
    [activeAdapter, appendAtLog, confirmedDtcCount, currentVoltage, isConnected, pids]
  );

  const selectedDtc =
    route.view === 'dtc-detail'
      ? dtcs.find((d) => d.code === route.dtcCode) ?? dtcs[0]
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <AppHeader
        route={route}
        vehicleModel={VEHICLE_INFO.model}
        isConnected={isConnected}
        voltage={currentVoltage}
        confirmedDtcCount={confirmedDtcCount}
        activePidCount={activePidCount}
        totalPidCount={pids.length}
        copiedReport={copiedReport}
        onNavigateTab={handleNavigateTab}
        onBack={handleBack}
        onCopyDtcReport={handleCopyDtcReport}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 lg:px-8 pt-4 pb-28 md:pb-10">
        {route.view === 'live' && (
          <LiveDataView
            pids={pids}
            dtcs={dtcs}
            isConnected={isConnected}
            isStreaming={isStreaming}
            baudKbps={activeAdapter.baudKbps}
            pollingMs={effectivePollingMs}
            onToggleStream={() => setIsStreaming((s) => !s)}
            onOpenPidSelector={() => setRoute({ view: 'pid-selector' })}
            onOpenDtcList={() => setRoute({ view: 'dtc' })}
            onOpenConnection={() => setRoute({ view: 'connection' })}
          />
        )}

        {route.view === 'pid-selector' && (
          <PidSelectorView
            pids={pids}
            onTogglePidEnabled={handleTogglePidEnabled}
            onTogglePidPriority={handleTogglePidPriority}
            onApply={() => {
              setRoute({ view: 'live' });
              showToast(`${activePidCount} sensores aplicados a Datos en vivo`);
            }}
          />
        )}

        {route.view === 'dtc' && (
          <DtcListView
            dtcs={dtcs}
            lastScanTime={lastScanTime}
            isConnected={isConnected}
            isScanning={isScanningDtc}
            onScanDtcs={handleScanDtcs}
            onRequestClearDtcs={() => setClearModalOpen(true)}
            onRestoreDemoDtcs={handleRestoreDemoDtcs}
            onSelectDtc={(dtcCode) => setRoute({ view: 'dtc-detail', dtcCode })}
          />
        )}

        {route.view === 'dtc-detail' && selectedDtc && (
          <DtcDetailView
            dtc={selectedDtc}
            isConnected={isConnected}
            onToggleChecklistItem={handleToggleChecklistItem}
            onOpenLiveData={() => setRoute({ view: 'live' })}
            onRequestClearDtcs={() => setClearModalOpen(true)}
          />
        )}

        {route.view === 'connection' && (
          <ConnectionView
            adapters={adapters}
            activeAdapterId={activeAdapterId}
            isConnected={isConnected}
            isScanning={isScanningBt}
            atLogs={atLogs}
            onScanAdapters={handleScanAdapters}
            onSelectAdapter={handleSelectAdapter}
            onResetAtz={handleResetAtz}
            onToggleConnection={handleToggleConnection}
            onSendAtCommand={handleSendAtCommand}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        confirmedDtcCount={confirmedDtcCount}
        onSelectTab={handleNavigateTab}
      />

      <ConfirmClearModal
        open={clearModalOpen}
        dtcCount={dtcs.length}
        onCancel={() => setClearModalOpen(false)}
        onConfirm={handleConfirmClearDtcs}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-[13px] font-semibold shadow-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
