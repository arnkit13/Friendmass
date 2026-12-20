import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Gift,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import Snowfall from '../components/Snowfall';
import ChristmasLights from '../components/ChristmasLights';
import MusicPlayer from '../components/MusicPlayer';
import SpinWheel from '../components/SpinWheel';
import {
  ChristmasTreeIcon,
  GiftBoxIcon,
} from '../components/FestiveIllustrations';
import {
  supabase,
  isSupabaseConfigured,
  SUPABASE_CONFIG_ERROR,
} from '../lib/supabase';
import '../styles/invitation.css';

export default function WheelPage() {
  const [nameInput, setNameInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [verifiedGuest, setVerifiedGuest] = useState(null);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (checking) return;

    const trimmed = nameInput.trim();
    if (!trimmed) {
      setError('Please enter the full name you used when you accepted the RSVP.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(SUPABASE_CONFIG_ERROR);
      return;
    }

    setError('');
    setChecking(true);

    try {
      const { data, error: rpcError } = await supabase.rpc(
        'check_wheel_access',
        { p_guest_name: trimmed }
      );

      if (rpcError) throw rpcError;

      const row = Array.isArray(data) ? data[0] : data;
      if (!row || !row.is_accepted) {
        setError(
          'We could not find an accepted RSVP with that name. Please enter the exact name you used when you accepted the invitation.'
        );
        return;
      }

      setVerifiedGuest({
        name: row.canonical_name || trimmed,
        alreadyPickedName: row.already_picked_name || '',
      });
    } catch (err) {
      setError(
        err?.message || 'Unable to verify your name right now. Please try again.'
      );
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="invitation-page">
      <Snowfall count={24} />
      <ChristmasLights count={18} />
      <MusicPlayer />

      <main className="invitation-container">
        <motion.header
          className="hero-header"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="hero-title">FRIENDSMASS</h1>
          <p className="hero-tagline">Gift Exchange Wheel</p>
        </motion.header>

        <motion.div
          className="revealed-card-wrap"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <article className="invitation-card">
            <div className="card-corner-decor card-corner-decor--tl">
              <ChristmasTreeIcon size={38} />
            </div>
            <div className="card-corner-decor card-corner-decor--tr">
              <GiftBoxIcon size={36} />
            </div>

            <div className="wheel-page-top-nav">
              <Link to="/" className="wheel-back-link">
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to Invitation</span>
              </Link>
            </div>

            {!verifiedGuest ? (
              <section className="rsvp-section" aria-labelledby="wheel-verify-heading">
                <div className="wheel-verify-icon" aria-hidden="true">
                  <UserCheck size={28} />
                </div>
                <h2 id="wheel-verify-heading" className="rsvp-heading">
                  Enter Your RSVP Name
                </h2>
                <p className="rsvp-subheading">
                  Write the exact name you entered when you accepted the
                  Friendsmass invitation to access the wheel.
                </p>

                <form onSubmit={handleVerify} noValidate>
                  <div className="rsvp-field-group">
                    <label htmlFor="wheel-guest-name" className="rsvp-label">
                      Guest Full Name
                    </label>
                    <input
                      id="wheel-guest-name"
                      type="text"
                      className={`rsvp-input ${error ? 'rsvp-input--error' : ''}`}
                      placeholder="e.g., James Hope"
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (error) setError('');
                      }}
                      disabled={checking}
                      autoComplete="name"
                    />
                  </div>

                  {error && (
                    <div className="rsvp-error-banner" role="alert">
                      <AlertCircle
                        size={18}
                        style={{ flexShrink: 0, marginTop: 2 }}
                        aria-hidden="true"
                      />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="wheel-spin-btn"
                    style={{ width: '100%' }}
                    disabled={checking}
                  >
                    {checking ? (
                      <>
                        <Loader2 size={18} className="icon-spin" aria-hidden="true" />
                        <span>CHECKING RSVP...</span>
                      </>
                    ) : (
                      <>
                        <Gift size={18} aria-hidden="true" />
                        <span>ACCESS SPIN THE WHEEL</span>
                      </>
                    )}
                  </button>
                </form>
              </section>
            ) : (
              <section className="rsvp-section" aria-label="Spin the Wheel">
                <div className="rsvp-confirmation" style={{ paddingTop: '0.5rem' }}>
                  <span className="confirmation-status-pill confirmation-status-pill--accepted">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    Verified Guest: {verifiedGuest.name}
                  </span>

                  {verifiedGuest.alreadyPickedName ? (
                    <div className="wheel-box">
                      <h3 className="wheel-title">Your Gift Exchange Match</h3>
                      <p className="wheel-subtitle">
                        You already spun the wheel! Here is the friend you drew:
                      </p>
                      <div className="wheel-winner-card">
                        <div className="wheel-winner-icon" aria-hidden="true">
                          <Gift size={30} />
                        </div>
                        <p className="wheel-winner-label">You drew:</p>
                        <p className="wheel-winner-name">
                          {verifiedGuest.alreadyPickedName}
                        </p>
                        <p className="wheel-winner-note">
                          Keep it a festive secret!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <SpinWheel guestName={verifiedGuest.name} />
                  )}
                </div>
              </section>
            )}
          </article>
        </motion.div>

        <footer className="invitation-footer">
          <p>Made with holiday cheer for Friendsmass</p>
        </footer>
      </main>
    </div>
  );
}
