import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CircleAlert, Eye, EyeOff, LoaderCircle, Lock, ShieldCheck, UserRound } from 'lucide-react';

interface LoginScreenProps {
  isSupabaseConfigured: boolean;
  error?: string | null;
  expiredMessage?: string | null;
  onLogin: (identifier: string, password: string) => Promise<void>;
}

const FAILURES_KEY   = 'casa_tahona_login_failures';
const LOCK_UNTIL_KEY = 'casa_tahona_login_lock_until';
const MAX_FAILURES   = 5;
const LOCK_MS        = 5 * 60 * 1000;

const readFailures  = () => Number(localStorage.getItem(FAILURES_KEY)   ?? 0);
const readLockUntil = () => Number(localStorage.getItem(LOCK_UNTIL_KEY) ?? 0);

// ─── reCAPTCHA-style widget ───────────────────────────────────────────────────

const HumanCheckbox: React.FC<{ verified: boolean; onVerify: () => void }> = ({ verified, onVerify }) => {
  const [verifying, setVerifying] = useState(false);

  const handleClick = () => {
    if (verified || verifying) return;
    setVerifying(true);
    setTimeout(() => { setVerifying(false); onVerify(); }, 1_400);
  };

  return (
    <button
      type="button"
      className="ui-login-check"
      onClick={handleClick}
      aria-label="No soy un robot"
      aria-pressed={verified}
      aria-busy={verifying}
    >
      <span className="ui-login-checkmark">
        {verifying ? <LoaderCircle className="animate-spin" size={16} aria-hidden="true" /> : verified && <Check size={16} aria-hidden="true" />}
      </span>
      <span>{verifying ? 'Verificando…' : 'No soy un robot'}</span>
      <ShieldCheck size={19} className="ml-auto text-slate-500" aria-hidden="true" />
    </button>
  );
};

// ─── Main ─────────────────────────────────────────────────────────────────────

const LoginScreen: React.FC<LoginScreenProps> = ({ isSupabaseConfigured, error, expiredMessage, onLogin }) => {
  const [step,       setStep]       = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState('');
  const [password,   setPassword]   = useState('');
  const [verified,   setVerified]   = useState(false);
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [lockUntil,  setLockUntil]  = useState(readLockUntil);

  const lockSeconds = useMemo(() => {
    const r = lockUntil - Date.now();
    return r > 0 ? Math.ceil(r / 1000) : 0;
  }, [lockUntil]);

  React.useEffect(() => {
    if (lockSeconds <= 0) return;
    const id = setInterval(() => setLockUntil(readLockUntil()), 1_000);
    return () => clearInterval(id);
  }, [lockSeconds]);

  const goToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!identifier.trim()) {
      setLocalError('Ingresa tu usuario o correo para continuar.');
      return;
    }
    setStep(2);
  };

  const goBack = () => {
    setStep(1);
    setLocalError(null);
    setPassword('');
    setVerified(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!isSupabaseConfigured) { setLocalError('Supabase no está configurado.'); return; }
    if (lockSeconds > 0)       { setLocalError(`Demasiados intentos. Espera ${lockSeconds}s.`); return; }
    if (!password.trim())      { setLocalError('Ingresa tu contraseña.'); return; }
    if (!verified)             { setLocalError('Completa la verificación "No soy un robot".'); return; }

    setLoading(true);
    try {
      await onLogin(identifier, password);
      localStorage.removeItem(FAILURES_KEY);
      localStorage.removeItem(LOCK_UNTIL_KEY);
    } catch (err) {
      const failures = readFailures() + 1;
      localStorage.setItem(FAILURES_KEY, String(failures));
      if (failures >= MAX_FAILURES) {
        const nextLock = Date.now() + LOCK_MS;
        localStorage.setItem(LOCK_UNTIL_KEY, String(nextLock));
        setLockUntil(nextLock);
        localStorage.setItem(FAILURES_KEY, '0');
      }
      setLocalError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.');
      setVerified(false);
    } finally {
      setLoading(false);
    }
  };

  const displayError = localError || error || expiredMessage;
  const failuresLeft = MAX_FAILURES - readFailures();

  const missingUser = step === 1 && localError === 'Ingresa tu usuario o correo para continuar.';
  const missingPassword = step === 2 && localError === 'Ingresa tu contraseña.';
  const missingVerification = step === 2 && localError === 'Completa la verificación "No soy un robot".';

  return (
    <main className="ui-login">
      <div className="ui-login-brand">
        <div className="ui-login-identity">
          <img className="ui-login-logo" src="/brand/casa-tahona-logo.png" alt="Casa Tahona · Vinos y Licores" width={1275} height={1233} fetchPriority="high" />
          <span>Yurécuaro</span>
        </div>
      </div>
      <section className="ui-login-main" aria-labelledby="login-title">
        <div className="ui-login-card">
          <div className="ui-login-step" aria-label={`Paso ${step} de 2`}>
            <span aria-hidden="true" className="is-active" /><span aria-hidden="true" className={step === 2 ? 'is-active' : ''} />
            <small>Paso {step} de 2</small>
          </div>
          <h1 id="login-title">{step === 1 ? 'Iniciar sesión' : 'Verificar identidad'}</h1>
          <p className="mb-6 mt-2 text-sm leading-relaxed text-slate-600">
            {step === 1 ? 'Ingresa tu usuario o correo para acceder.' : 'Ingresa tu contraseña y completa la verificación.'}
          </p>

          {displayError && !(missingUser || missingPassword || missingVerification) && (
            <div className="ui-notice ui-notice-error mb-4 flex items-center gap-2" role="alert">
              <CircleAlert size={17} className="shrink-0" aria-hidden="true" />{displayError}
            </div>
          )}
          {!isSupabaseConfigured && (
            <p className="ui-notice mb-4 border border-amber-200 bg-amber-50 text-amber-900" role="status">
              El acceso está pendiente de configuración. Contacta a tu administrador.
            </p>
          )}

          {step === 1 ? (
            <form onSubmit={goToStep2} className="space-y-5">
              <div>
                <label htmlFor="login-user">Usuario o correo</label>
                <div className="ui-login-field">
                  <UserRound size={17} aria-hidden="true" />
                  <input
                    id="login-user"
                    value={identifier}
                    onChange={event => setIdentifier(event.target.value)}
                    placeholder="usuario@empresa.com"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                    aria-invalid={missingUser}
                    aria-describedby={missingUser ? 'login-user-error' : undefined}
                  />
                </div>
                {missingUser && <p className="ui-login-error" id="login-user-error" role="alert">{localError}</p>}
              </div>
              <button type="submit" className="ui-primary w-full">Continuar <ArrowRight size={16} aria-hidden="true" /></button>
            </form>
          ) : (
            <form onSubmit={submit} className="space-y-5" aria-busy={loading}>
              <div className="ui-login-account">
                <UserRound size={17} aria-hidden="true" />
                <span>{identifier}</span>
                <button type="button" onClick={goBack}><ArrowLeft size={15} aria-hidden="true" /> Cambiar</button>
              </div>
              <div>
                <label htmlFor="login-password">Contraseña</label>
                <div className="ui-login-field">
                  <Lock size={17} aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    placeholder="••••••••••"
                    autoComplete="current-password"
                    autoFocus
                    aria-invalid={missingPassword}
                    aria-describedby={missingPassword ? 'login-password-error' : undefined}
                  />
                  <button type="button" className="ui-dismiss" onClick={() => setShowPass(value => !value)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {missingPassword && <p className="ui-login-error" id="login-password-error" role="alert">{localError}</p>}
              </div>
              <div>
                <HumanCheckbox verified={verified} onVerify={() => setVerified(true)} />
                {missingVerification && <p className="ui-login-error" role="alert">{localError}</p>}
              </div>
              <button type="submit" disabled={loading || lockSeconds > 0} className="ui-primary w-full">
                {loading && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}
                {loading ? 'Validando acceso…' : lockSeconds > 0 ? `Bloqueado · espera ${lockSeconds}s` : 'Iniciar sesión'}
              </button>
              {lockSeconds === 0 && readFailures() > 0 && (
                <p className="text-sm text-amber-800" role="status">
                  {failuresLeft} intento{failuresLeft !== 1 ? 's' : ''} restante{failuresLeft !== 1 ? 's' : ''} antes del bloqueo
                </p>
              )}
            </form>
          )}
        </div>
      </section>
    </main>
  );
};

export default LoginScreen;
