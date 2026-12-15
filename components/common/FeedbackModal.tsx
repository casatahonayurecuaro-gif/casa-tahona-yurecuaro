import { CircleAlert, CircleCheck, LoaderCircle, TriangleAlert, X } from 'lucide-react';
import ModalFrame from './ModalFrame';

export type FeedbackType = 'success' | 'error' | 'alert' | 'loading';

interface FeedbackModalProps {
  isOpen: boolean;
  type: FeedbackType;
  title: string;
  description?: string;
  onClose?: () => void;
}

const feedback = {
  success: { Icon: CircleCheck, message: 'Operación realizada correctamente.' },
  error: { Icon: CircleAlert, message: 'No se pudo completar la operación.' },
  alert: { Icon: TriangleAlert, message: 'Revisa la información e intenta nuevamente.' },
  loading: { Icon: LoaderCircle, message: 'Procesando…' },
};

export default function FeedbackModal({ isOpen, type, title, description, onClose }: FeedbackModalProps) {
  if (!isOpen) return null;

  const { Icon, message } = feedback[type];
  const dismissible = type !== 'loading' && onClose;

  return (
    <ModalFrame className="fixed inset-0 z-[120] flex items-center">
      <section className={`ui-feedback-${type} w-full max-w-sm bg-white p-5`} aria-busy={type === 'loading'}>
        <div className="flex items-start gap-3">
          <span className="ui-feedback-icon"><Icon size={20} className={type === 'loading' ? 'animate-spin' : ''} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1 break-words">
            <h3>{title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600" role={type === 'error' ? 'alert' : 'status'}>{description || message}</p>
          </div>
          {dismissible && <button type="button" className="ui-dismiss" onClick={onClose} aria-label="Cerrar"><X size={18} /></button>}
        </div>
        {dismissible && <div className="mt-5 flex justify-end"><button type="button" className="ui-primary" onClick={onClose}>Aceptar</button></div>}
      </section>
    </ModalFrame>
  );
}
