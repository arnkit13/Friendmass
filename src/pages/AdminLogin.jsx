import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
} from '../lib/supabase';
import '../styles/admin.css';

const FAMILY_ADMIN_EMAIL = 'admin@familymass.local';

export default function AdminLogin({ groupType = 'friends' }) {
  const navigate = useNavigate();
  const isFamily = groupType === 'family';
  const dashboardPath = isFamily ? '/family/admin/dashboard' : '/admin/dashboard';
  const domainSuffix = isFamily ? 'familymass.local' : 'friendsmass.local';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const activeEmail = data?.session?.user?.email?.toLowerCase();
      if (!activeEmail) return;

      const matchesGroup = isFamily
        ? activeEmail === FAMILY_ADMIN_EMAIL
        : activeEmail !== FAMILY_ADMIN_EMAIL;

      if (matchesGroup) {
        navigate(dashboardPath, { replace: true });
      }
    });
  }, [navigate, isFamily, dashboardPath]);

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
      : `${trimmedInput}@${domainSuffix}`;

    setIsSubmitting(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: authEmail,
        password,
      });

      if (authError) {
        throw authError;
      }

      const signedInEmail = authData?.user?.email?.toLowerCase();
      if (isFamily && signedInEmail !== FAMILY_ADMIN_EMAIL) {
        await supabase.auth.signOut();
        throw new Error('This login is restricted to the Family administrator account.');
      }
      if (!isFamily && signedInEmail === FAMILY_ADMIN_EMAIL) {
        await supabase.auth.signOut();
        throw new Error('Please use /family/admin/login for the Family administrator account.');
      }

      navigate(dashboardPath, { replace: true });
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
            <span>{isFamily ? 'Familymass Admin' : 'Friendsmass Admin'}</span>
          </div>
          <h1 className="admin-login-title">
            {isFamily ? 'Family Admin Sign In' : 'Administrator Sign In'}
          </h1>
          <p className="admin-login-subtitle">
            {isFamily
              ? 'Sign in to manage your Family Gift Exchange & names.'
              : 'Sign in with your Supabase administrator account to view guest RSVPs.'}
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
