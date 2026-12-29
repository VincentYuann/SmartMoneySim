import { type FormEvent, type RefObject, useEffect, useState } from 'react';
import { Button } from './ui/Button';

export type BrokerId = 'tradovate';

export interface AddConnectionCredentials {
  username: string;
  password: string;
  saveCredentials: boolean;
}

interface BrokerOption {
  id: BrokerId;
  name: string;
  logoSrc: string;
}

const BROKERS: readonly BrokerOption[] = [
  {
    id: 'tradovate',
    name: 'Tradovate',
    logoSrc: '/tradovate-logo.svg',
  },
];

interface AddConnectionDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  authConnecting: boolean;
  lastError: string | null;
  connectionCount: number;
  onStartLogin: (credentials: AddConnectionCredentials) => Promise<boolean> | void;
  onClose?: () => void;
}

export function AddConnectionDialog({
  dialogRef,
  authConnecting,
  lastError,
  connectionCount,
  onStartLogin,
  onClose,
}: AddConnectionDialogProps) {
  const [step, setStep] = useState<'broker' | 'login'>('broker');
  const [selectedBroker, setSelectedBroker] = useState<BrokerId>('tradovate');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saveCredentials, setSaveCredentials] = useState(true);
  const [waitingForAuth, setWaitingForAuth] = useState(false);
  const [initialConnectionCount, setInitialConnectionCount] = useState(connectionCount);

  useEffect(() => {
    if (waitingForAuth && connectionCount > initialConnectionCount) {
      setWaitingForAuth(false);
      dialogRef.current?.close();
    }
  }, [waitingForAuth, connectionCount, initialConnectionCount, dialogRef]);

  useEffect(() => {
    if (waitingForAuth && !authConnecting && lastError) {
      setWaitingForAuth(false);
    }
  }, [waitingForAuth, authConnecting, lastError]);

  const activeBroker = BROKERS.find((b) => b.id === selectedBroker) ?? BROKERS[0];

  const handleClose = () => {
    setStep('broker');
    setUsername('');
    setPassword('');
    setShowPassword(false);
    setWaitingForAuth(false);
    onClose?.();
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  const handleSelectBroker = (brokerId: BrokerId) => {
    setSelectedBroker(brokerId);
    setStep('login');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) return;
    setInitialConnectionCount(connectionCount);
    setWaitingForAuth(true);
    const result = await onStartLogin({
      username: trimmedUser,
      password,
      saveCredentials,
    });
    if (result === false) {
      setWaitingForAuth(false);
    }
  };

  const busy = waitingForAuth || authConnecting;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-conn-title"
      onClose={handleClose}
      onClick={handleBackdropClick}
      className="m-0 h-dvh w-screen max-w-none max-h-none rounded-none border-0 overflow-y-auto sm:m-auto sm:h-auto sm:w-[calc(100%-2rem)] sm:max-w-md sm:rounded-md sm:border sm:border-dark-border bg-dark-surface p-0 text-dark-on-surface"
    >
      <div className="relative px-5 pt-10 pb-5 sm:pt-5 sm:pb-4 flex flex-col items-center text-center">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
          className="absolute top-3.5 right-3.5 inline-flex items-center justify-center w-9 h-9 sm:w-7 sm:h-7 rounded text-dark-on-muted hover:text-dark-on-surface hover:bg-dark-surface-high transition-colors duration-100 ease-out cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            close
          </span>
        </button>

        {step === 'broker' ? (
          <>
            <h2 id="add-conn-title" className="font-headline text-[18px] leading-[24px] font-semibold text-dark-on-surface">
              Add Connection
            </h2>
            <p className="mt-1 text-[12px] font-medium uppercase tracking-[0.06em] text-dark-on-muted">
              Select Platform
            </p>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <img
              src={activeBroker.logoSrc}
              alt={activeBroker.name}
              className="h-7 w-auto broker-logo-invert select-none"
            />
            <h2 id="add-conn-title" className="sr-only">
              Sign in to {activeBroker.name}
            </h2>
          </div>
        )}
      </div>

      {step === 'broker' ? (
        <div className="px-5 pb-5">
          <div className="rounded-md bg-dark-bg border border-dark-border p-4 flex flex-wrap items-center justify-center gap-3">
            {BROKERS.map((broker) => (
              <button
                key={broker.id}
                type="button"
                aria-label={broker.name}
                onClick={() => handleSelectBroker(broker.id)}
                className="px-6 py-4 rounded border border-dark-border bg-dark-surface hover:bg-dark-surface-high hover:border-brand-blue transition-colors duration-100 ease-out flex items-center justify-center cursor-pointer"
              >
                <img
                  src={broker.logoSrc}
                  alt=""
                  className="h-7 w-auto broker-logo-invert select-none"
                />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="px-5 pb-5 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="add-conn-username" className="text-[12px] font-medium text-dark-on-muted">
              Username
            </label>
            <input
              id="add-conn-username"
              type="text"
              autoComplete="username"
              required
              autoFocus
              disabled={busy}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Tradovate username"
              className="w-full px-3 py-2.5 sm:py-2 rounded bg-dark-bg border border-dark-border text-base sm:text-[13px] text-dark-on-surface placeholder:text-dark-on-muted/60 disabled:opacity-50"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="add-conn-password" className="text-[12px] font-medium text-dark-on-muted">
              Password
            </label>
            <div className="relative flex items-center">
              <input
                id="add-conn-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                disabled={busy}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-3 pr-10 sm:pr-9 py-2.5 sm:py-2 rounded bg-dark-bg border border-dark-border text-base sm:text-[13px] text-dark-on-surface placeholder:text-dark-on-muted/60 disabled:opacity-50"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1.5 sm:right-2 inline-flex items-center justify-center w-8 h-8 sm:w-auto sm:h-auto p-1 text-dark-on-muted hover:text-dark-on-surface cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[16px]" aria-hidden="true">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2.5 sm:gap-2 py-0.5 text-[13px] sm:text-[12px] text-dark-on-muted cursor-pointer select-none">
            <input
              type="checkbox"
              disabled={busy}
              checked={saveCredentials}
              onChange={(e) => setSaveCredentials(e.target.checked)}
              className="w-4 h-4 sm:w-3.5 sm:h-3.5 rounded border-dark-border accent-brand-blue"
            />
            <span>Save for auto-login</span>
          </label>

          {busy && (
            <div
              role="status"
              aria-live="polite"
              className="px-3.5 py-2.5 rounded bg-dark-surface-high border border-dark-border flex items-center gap-2.5 text-[12px] text-dark-on-surface"
            >
              <span className="material-symbols-outlined text-[16px] text-brand-blue animate-spin shrink-0" aria-hidden="true">
                progress_activity
              </span>
              <span>Signing in to {activeBroker.name}...</span>
            </div>
          )}

          {!busy && lastError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded bg-flatten-red/10 border border-flatten-red/40 text-[12px] text-loss"
            >
              {lastError}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="md"
              disabled={busy}
              onClick={() => setStep('broker')}
              className="px-2 -ml-2"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back</span>
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={busy || !username.trim() || !password}
              aria-busy={busy}
            >
              {busy ? 'Signing in...' : 'Sign In'}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
