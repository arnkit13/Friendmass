import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
} from '../lib/supabase';
import '../styles/admin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session) {
        navigate('/admin/dashboard', { replace: true });
      }
    });
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured || !supabase) {
      setError(SUPABASE_CONFIG_ERROR);
      return;
    }

    const trimmedInput = email.trim();
    if (!trimmedInput || !password) {
      setError('Please enter both your administrator email/username and password.');
      return;
    }

    const authEmail = trimmedInput.includes('@')
      ? trimmedInput
      : `${trimmedInput}@friendsmass.local`;

    setIsSubmitting(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password,
      });

      if (authError) {
        throw authError;
      }

      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(
        err?.message || 'Unable to sign in. Please check your credentials.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <main className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-brand-pill">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Friendsmass Admin</span>
          </div>
          <h1 className="admin-login-title">Administrator Sign In</h1>
          <p className="admin-login-subtitle">
            Sign in with your Supabase administrator account to view guest RSVPs.
          </p>
        </div>

        <form className="admin-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="admin-alert admin-alert--error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="admin-field">
            <label htmlFor="admin-email" className="admin-label">
              Email or Username
            </label>
            <div className="admin-input-wrap">
              <Mail size={18} className="admin-input-icon" aria-hidden="true" />
              <input
                id="admin-email"
                type="text"
                className="admin-input"
                placeholder="admin or admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password" className="admin-label">
              Password
            </label>
            <div className="admin-input-wrap">
              <Lock size={18} className="admin-input-icon" aria-hidden="true" />
              <input
                id="admin-password"
                type="password"
                className="admin-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="admin-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="icon-spin" aria-hidden="true" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In to Dashboard</span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
