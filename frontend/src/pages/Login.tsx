import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Field, Spinner, btnPrimary, inputCls } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isDemoMode } from '../lib/api';

export default function Login() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const next = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('user@example.com');
  const [password, setPassword] = useState('User@1234');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      push(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role !== 'USER' ? '/admin' : next, { replace: true });
    } catch (err) {
      push(err instanceof Error ? err.message : 'Login failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="rounded-3xl border border-chai-200/70 bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl text-chai-950">Welcome back</h1>
        <p className="mt-1.5 text-sm text-stone-500">Sign in to reserve lots and track your parcels.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Email">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Password">
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} />
          </Field>
          <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
            {busy ? <Spinner /> : 'Sign in'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-500">
          New to the bazaar?{' '}
          <Link to="/register" className="font-semibold text-leaf-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      {isDemoMode() && (
        <div className="mt-4 rounded-2xl border border-chai-200 bg-chai-50 p-5 text-sm text-chai-800">
          <p className="font-bold">🍃 Demo accounts</p>
          <ul className="mt-2 space-y-1 font-mono text-xs leading-relaxed">
            <li>user@example.com · User@1234 — taster</li>
            <li>admin@example.com · Admin@123 — auction keeper</li>
            <li>superadmin@example.com · SuperAdmin@123 — head keeper</li>
          </ul>
        </div>
      )}
    </div>
  );
}
