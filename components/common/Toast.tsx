import { CircleAlert, CircleCheck, X } from 'lucide-react';

export type ToastType = 'success' | 'error';

interface ToastProps {
  type: ToastType;
  message: string;
  onClose: () => void;
}

export default function Toast({ type, message, onClose }: ToastProps) {
  const success = type === 'success';
  const Icon = success ? CircleCheck : CircleAlert;

  return (
    <div className={`ui-toast ui-feedback-${type}`}>
      <span className="ui-feedback-icon"><Icon size={19} aria-hidden="true" /></span>
      <div className="min-w-0 flex-1 break-words" role={success ? 'status' : 'alert'}>
        <strong className="block text-sm">{success ? 'Operación completada' : 'Atención'}</strong>
        <p className="mt-1 text-sm leading-snug text-slate-600">{message}</p>
      </div>
      <button type="button" className="ui-dismiss" onClick={onClose} aria-label="Cerrar notificación">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
