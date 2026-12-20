import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import '../styles/admin.css';

const FAMILY_ADMIN_EMAIL = 'admin@familymass.local';

export default function ProtectedRoute({ groupType = 'friends' }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data?.session ?? null);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession ?? null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <Loader2 size={32} className="icon-spin" aria-hidden="true" />
        <span>Verifying administrator session...</span>
      </div>
    );
  }

  const loginPath =
    groupType === 'family' ? '/family/admin/login' : '/admin/login';

  if (!isSupabaseConfigured || !session) {
    return <Navigate to={loginPath} replace />;
  }

  const userEmail = session.user?.email?.toLowerCase();
  const isFamilyUser = userEmail === FAMILY_ADMIN_EMAIL;

  if (groupType === 'family' && !isFamilyUser) {
    return <Navigate to="/family/admin/login" replace />;
  }

  if (groupType === 'friends' && isFamilyUser) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet context={{ session }} />;
}
