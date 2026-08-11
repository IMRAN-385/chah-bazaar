import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Field, Spinner, btnPrimary, inputCls } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, contactNo: contactNo.trim() || undefined });
      push('Account created — the auction floor awaits!');
      navigate('/', { replace: true });
    } catch (err) {
      push(err instanceof Error ? err.message : 'Registration failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-chai-200/70 bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl text-chai-950">Join the tasting circle</h1>
        <p className="mt-1.5 text-sm text-stone-500">
          One account for reserving lots, tasting notes and parcel tracking.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Full name">
            <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Ayesha Rahman" />
          </Field>
          <Field label="Email">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} placeholder="you@example.com" />
          </Field>
          <Field label="Password">
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={inputCls} placeholder="At least 6 characters" />
          </Field>
          <Field label="Contact number (optional)">
            <input value={contactNo} onChange={(e) => setContactNo(e.target.value)} className={inputCls} placeholder="+8801XXXXXXXXX" />
          </Field>
          <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
            {busy ? <Spinner /> : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-stone-500">
          Already a member?{' '}
          <Link to="/login" className="font-semibold text-leaf-600 hover:underline">
            Sign in instead
          </Link>
        </p>
      </div>
    </div>
  );
}
