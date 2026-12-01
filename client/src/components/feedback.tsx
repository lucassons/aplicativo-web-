import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { Button } from './ui';

/* --------------------------------- Modal ---------------------------------- */

// Pilha de modais abertos: só o do topo reage ao Esc / Tab.
const modalStack: number[] = [];
let modalSeq = 0;

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  dismissable = true,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg' | 'xl';
  dismissable?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const myId = ++modalSeq;
    modalStack.push(myId);
    const onKey = (e: KeyboardEvent) => {
      if (modalStack[modalStack.length - 1] !== myId) return;
      if (e.key === 'Escape' && dismissable) closeRef.current();
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      const target = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current;
      target?.focus({ preventScroll: true });
    });
    return () => {
      modalStack.splice(modalStack.indexOf(myId), 1);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, dismissable]);

  if (!open) return null;
  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && dismissable) onClose();
      }}
    >
      <div className={`modal ${size !== 'md' ? `modal-${size}` : ''}`} role="dialog" aria-modal="true" ref={panelRef} tabIndex={-1}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          {dismissable && <Button variant="ghost" size="sm" iconOnly aria-label="Fechar" icon={<X />} onClick={onClose} />}
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------ Confirmação ------------------------------- */

interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  /** Checkbox opcional (ex.: "excluir também as imagens"). */
  checkbox?: string;
}
type ConfirmResult = { confirmed: boolean; checked: boolean };
type ConfirmFn = (opts: ConfirmOptions) => Promise<ConfirmResult>;

/* ---------------------------------- Toast --------------------------------- */

type ToastTone = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  tone: ToastTone;
  title: string;
  message?: string;
}
type ToastFn = (tone: ToastTone, title: string, message?: string) => void;

const FeedbackContext = createContext<{ toast: ToastFn; confirm: ConfirmFn } | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pending, setPending] = useState<(ConfirmOptions & { resolve: (r: ConfirmResult) => void }) | null>(null);
  const [checked, setChecked] = useState(false);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback<ToastFn>(
    (tone, title, message) => {
      const id = nextId.current++;
      setToasts((t) => [...t.slice(-3), { id, tone, title, message }]);
      setTimeout(() => dismiss(id), tone === 'error' ? 8000 : 4500);
    },
    [dismiss],
  );
  const confirm = useCallback<ConfirmFn>(
    (opts) =>
      new Promise((resolve) => {
        setChecked(false);
        setPending({ ...opts, resolve });
      }),
    [],
  );

  const close = (confirmed: boolean) => {
    pending?.resolve({ confirmed, checked });
    setPending(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      <Modal
        open={Boolean(pending)}
        onClose={() => close(false)}
        title={pending?.title ?? ''}
        footer={
          <>
            <Button onClick={() => close(false)}>Cancelar</Button>
            <Button variant={pending?.tone === 'primary' ? 'primary' : 'danger'} onClick={() => close(true)} data-autofocus>
              {pending?.confirmLabel ?? 'Confirmar'}
            </Button>
          </>
        }
      >
        <div className="stack">
          <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
            {pending?.tone !== 'primary' && <AlertTriangle style={{ color: 'var(--danger)', flex: 'none', width: 20 }} aria-hidden />}
            <div className="muted">{pending?.message}</div>
          </div>
          {pending?.checkbox && (
            <label className="checkbox">
              <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
              <span>{pending.checkbox}</span>
            </label>
          )}
        </div>
      </Modal>
      {createPortal(
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => {
            const Icon = t.tone === 'success' ? CheckCircle2 : t.tone === 'error' ? XCircle : Info;
            return (
              <div key={t.id} className={`toast toast-${t.tone}`} role={t.tone === 'error' ? 'alert' : 'status'}>
                <Icon aria-hidden />
                <div style={{ minWidth: 0 }}>
                  <div className="toast-title">{t.title}</div>
                  {t.message && <div className="toast-msg">{t.message}</div>}
                </div>
                <Button variant="ghost" size="sm" iconOnly aria-label="Fechar aviso" icon={<X />} onClick={() => dismiss(t.id)} />
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error('useFeedback precisa estar dentro de <FeedbackProvider>');
  return ctx;
}
