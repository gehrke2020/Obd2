import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ConfirmClearModalProps {
  open: boolean;
  dtcCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmClearModal({
  open,
  dtcCount,
  onCancel,
  onConfirm,
}: ConfirmClearModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="clear-dtc-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-light-error-container text-light-error flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="clear-dtc-title"
                className="font-headline text-[18px] leading-6 font-semibold text-light-on-surface"
              >
                Borrar códigos DTC
              </h2>
              <p className="font-mono text-[12px] text-light-on-surface-variant">
                Servicio OBD-II Modo 04
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar"
            className="w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
          Se enviará el comando <span className="font-mono font-semibold text-light-on-surface">04</span> para borrar {dtcCount} código{dtcCount === 1 ? '' : 's'} de falla almacenado{dtcCount === 1 ? '' : 's'}, apagar el testigo MIL y reiniciar los monitores de emisiones.
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-12 px-4 py-2 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-[14px] font-semibold hover:bg-light-surface-container transition-colors duration-100 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-1.5 min-h-12 px-4 py-2 rounded-full bg-light-error text-light-on-error font-label text-[14px] font-semibold hover:opacity-90 transition-opacity duration-100 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Confirmar borrado</span>
          </button>
        </div>
      </div>
    </div>
  );
}
