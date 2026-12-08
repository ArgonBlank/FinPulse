import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) return null;

  const styles = {
    success: 'border-emerald-500/35 bg-zinc-900/95 text-emerald-300 shadow-glow-emerald',
    error: 'border-rose-500/35 bg-zinc-900/95 text-rose-300 shadow-glow-rose',
    info: 'border-cyan-500/35 bg-zinc-900/95 text-cyan-300 shadow-glow',
  };

  const Icon =
    toast.type === 'success'
      ? CheckCircle2
      : toast.type === 'error'
        ? AlertCircle
        : Info;

  return (
    <div className="fixed top-4 right-4 left-4 sm:left-auto sm:w-96 z-50 pointer-events-none">
      <div
        role="status"
        className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl ${styles[toast.type]}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <p className="text-sm font-medium text-zinc-100 flex-1">{toast.text}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar aviso"
          className="text-zinc-400 hover:text-zinc-100 transition"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
