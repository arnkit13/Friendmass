import { useState } from 'react';
import { motion } from 'framer-motion';
import {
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

export default function FamilyWheelPage() {
  const [nameInput, setNameInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [verifiedGuest, setVerifiedGuest] = useState(null);

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (checking) return;

    const trimmed = nameInput.trim();
    if (!trimmed) {
      setVerifyError('Please enter your family member name.');
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setVerifyError(SUPABASE_CONFIG_ERROR);
      return;
    }

    setVerifyError('');
    setChecking(true);

    try {
      const { data, error: rpcError } = await supabase.rpc(
        'check_wheel_access',
        { p_guest_name: trimmed, p_group_type: 'family' }
      );

      if (rpcError) throw rpcError;

      const row = Array.isArray(data) ? data[0] : data;
      if (!row || !row.is_accepted) {
        setVerifyError(
          'We could not find that name in the Family list. Please check your spelling and try again.'
        );
        return;
      }

      setVerifiedGuest({
        name: row.canonical_name || trimmed,
        alreadyPickedName: row.already_picked_name || '',
      });
    } catch (err) {
      setVerifyError(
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
          <h1 className="hero-title">FAMILYMASS</h1>
          <p className="hero-tagline">Family Christmas Gift Exchange</p>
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

            {!verifiedGuest ? (
              <section className="rsvp-section" aria-labelledby="family-verify-heading">
                <div className="wheel-verify-icon" aria-hidden="true">
                  <UserCheck size={28} />
                </div>
                <h2 id="family-verify-heading" className="rsvp-heading">
                  Enter Your Name to Spin
                </h2>
                <p className="rsvp-subheading">
                  Write your name below to access the Family Gift Exchange wheel.
                </p>

                <form onSubmit={handleVerifySubmit} noValidate>
                  <div className="rsvp-field-group">
                    <label htmlFor="family-wheel-name" className="rsvp-label">
                      Family Member Name
                    </label>
                    <input
                      id="family-wheel-name"
                      type="text"
                      className={`rsvp-input ${verifyError ? 'rsvp-input--error' : ''}`}
                      placeholder="Input your first name to spin"
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (verifyError) setVerifyError('');
                      }}
                      disabled={checking}
                    />
                  </div>

                  {verifyError && (
                    <div className="rsvp-error-banner" role="alert">
                      <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                      <span>{verifyError}</span>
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
                        <span>CHECKING NAME...</span>
                      </>
                    ) : (
                      <>
                        <Gift size={18} aria-hidden="true" />
                        <span>ACCESS FAMILY WHEEL</span>
                      </>
                    )}
                  </button>
                </form>
              </section>
            ) : (
              <section className="rsvp-section" aria-label="Family Spin the Wheel">
                <div className="rsvp-confirmation" style={{ paddingTop: '0.5rem' }}>
                  <span className="confirmation-status-pill confirmation-status-pill--accepted">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    Family Member: {verifiedGuest.name}
                  </span>

                  {verifiedGuest.alreadyPickedName ? (
                    <div className="wheel-box">
                      <h3 className="wheel-title">Your Family Gift Match</h3>
                      <p className="wheel-subtitle">
                        You already spun the wheel! Here is who you drew:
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
                    <SpinWheel guestName={verifiedGuest.name} groupType="family" />
                  )}
                </div>
              </section>
            )}
          </article>
        </motion.div>

        <footer className="invitation-footer">
          <p>Made with holiday cheer for Familymass</p>
        </footer>
      </main>
    </div>
  );
}
