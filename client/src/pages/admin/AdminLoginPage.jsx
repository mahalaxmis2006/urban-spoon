import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleAutoFillDemo = () => {
    setEmail('admin@urbanspoon.studio');
    setPassword('UrbanSpoonAdmin!2026');
    setError('');
    showToast('Demo admin credentials filled. Click Enter Console to sign in.', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      showToast('Welcome back to the Host Console.', 'success');
      navigate('/admin');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="us-surface flex min-h-screen items-center justify-center px-5 py-12">
      <div className="us-card w-full max-w-md border p-8 shadow-xl sm:p-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em]">
            <Lock className="h-3.5 w-3.5 text-[#211421] dark:text-[#D6FF52]" />
            <span>Protected Console</span>
          </div>
          <span className="bg-[#D6FF52] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#211421]">
            Admin
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold uppercase tracking-[-0.03em]">
          URBAN SPOON TEAM
        </h1>
        <p className="us-text-muted mt-2 text-sm">
          Sign in with your host or manager credentials to manage reservations, menu rotations, and floor capacity.
        </p>

        {/* One-Click Auto-Fill Demo Option */}
        <div className="us-muted-box mt-5 flex items-center justify-between gap-3 border p-3.5">
          <div className="text-xs">
            <p className="font-semibold">Demo Host Access</p>
            <p className="us-text-muted text-[11px]">admin@urbanspoon.studio</p>
          </div>
          <button
            type="button"
            onClick={handleAutoFillDemo}
            className="inline-flex shrink-0 items-center gap-1.5 bg-[#D6FF52] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#211421] transition-transform hover:-translate-y-0.5"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Auto-Fill
          </button>
        </div>

        {error && (
          <div className="mt-5 border border-[#FF7A8A] bg-[#2E131D] px-4 py-3 text-xs text-[#FF9AA6]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="admin-email" className="block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@urbanspoon.studio"
              className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-[11px] font-semibold uppercase tracking-[0.18em]">
              Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="us-input mt-2 w-full border px-4 py-3 text-sm focus:border-[#211421] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="us-btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-xs font-bold uppercase tracking-[0.18em] transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Enter Console'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="us-border mt-6 border-t pt-4 text-center">
          <Link to="/" className="us-text-muted text-xs hover:underline">
            ← Return to Public Dining Site
          </Link>
        </div>
      </div>
    </div>
  );
}
