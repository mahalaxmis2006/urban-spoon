import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';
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
    <div className="flex min-h-screen items-center justify-center bg-[#211421] px-5 text-[#F6F0E7]">
      <div className="w-full max-w-md border border-[#F6F0E7]/18 bg-[#2A1A2B]/50 p-8 sm:p-10">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D6FF52]">
          <Lock className="h-3.5 w-3.5" />
          Protected Console
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-[-0.03em]">
          URBAN SPOON TEAM
        </h1>
        <p className="mt-2 text-sm text-[#B8A3C9]">
          Sign in with your host or manager credentials to manage reservations, menu rotations, and floor capacity.
        </p>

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
              className="mt-2 w-full border border-[#F6F0E7]/20 bg-[#211421] px-4 py-3 text-sm focus:border-[#D6FF52] focus:outline-none"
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
              className="mt-2 w-full border border-[#F6F0E7]/20 bg-[#211421] px-4 py-3 text-sm focus:border-[#D6FF52] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 bg-[#D6FF52] py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#211421] disabled:opacity-60"
          >
            {loading ? 'Signing In...' : 'Enter Console'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#F6F0E7]/12 pt-4 text-center">
          <Link to="/" className="text-xs text-[#95879A] hover:text-[#D6FF52]">
            ← Return to Public Dining Site
          </Link>
        </div>
      </div>
    </div>
  );
}
