import { useContext } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastContext } from '../context/ToastContext';

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const STYLES = {
  success: 'border-emerald-500/40 bg-navy-900/95 text-emerald-300',
  error: 'border-rose-500/40 bg-navy-900/95 text-rose-300',
  info: 'border-blue-500/40 bg-navy-900/95 text-blue-300',
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useContext(ToastContext);

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((item) => {
        const Icon = ICONS[item.type] || Info;
        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-card backdrop-blur-md transition-all ${
              STYLES[item.type] || STYLES.info
            }`}
          >
            <Icon className="h-5 w-5 shrink-0 mt-0.5" />
            <p className="text-sm text-slate-100 flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              className="text-slate-400 hover:text-slate-200 transition"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
