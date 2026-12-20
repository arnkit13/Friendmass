import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Gift, MapPin, TreePine } from 'lucide-react';
import Snowfall from '../components/Snowfall';
import ChristmasLights from '../components/ChristmasLights';
import MusicPlayer from '../components/MusicPlayer';
import InvitationEnvelope from '../components/InvitationEnvelope';
import RSVPForm from '../components/RSVPForm';
import {
  ChristmasTreeIcon,
  GiftBoxIcon,
  CandyCaneIcon,
  StarOrnamentIcon,
} from '../components/FestiveIllustrations';
import '../styles/invitation.css';

export default function Home() {
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);

  return (
    <div className="invitation-page">
      <Snowfall count={28} />
      <ChristmasLights count={18} />
      <MusicPlayer />

      <main className="invitation-container">
        <motion.header
          className="hero-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <div className="hero-badge">
            <span>You&apos;re Invited to Celebrate</span>
          </div>

          <h1 className="hero-title">FRIENDSMASS</h1>

          <p className="hero-tagline">
            &ldquo;The most wonderful time with friends.&rdquo;
          </p>
          <p className="hero-subtitle">
            Good friends. Great memories. Christmas magic.
          </p>

          <div className="festive-ornaments-row" aria-hidden="true">
            <ChristmasTreeIcon size={38} />
            <CandyCaneIcon size={32} />
            <StarOrnamentIcon size={32} />
            <GiftBoxIcon size={36} />
          </div>
        </motion.header>

        <AnimatePresence mode="wait">
          {!isEnvelopeOpen ? (
            <InvitationEnvelope
              key="envelope"
              onOpen={() => setIsEnvelopeOpen(true)}
            />
          ) : (
            <motion.div
              key="revealed-invitation"
              className="revealed-card-wrap"
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
            >
              <article className="invitation-card">
                <div className="card-corner-decor card-corner-decor--tl">
                  <ChristmasTreeIcon size={40} />
                </div>
                <div className="card-corner-decor card-corner-decor--tr">
                  <GiftBoxIcon size={38} />
                </div>

                <div className="card-header">
                  <span className="card-eyebrow">
                    Official Party Invitation
                  </span>
                  <h2 className="card-title">Join Us for Friendsmass!</h2>
                  <p className="card-intro">
                    Gather around for laughter, holiday cheer, cozy treats, and
                    unforgettable moments with your favorite people.
                  </p>
                </div>

                <div className="party-details-grid">
                  <div className="detail-tile">
                    <div className="detail-icon-circle detail-icon-circle--red">
                      <TreePine size={22} aria-hidden="true" />
                    </div>
                    <span className="detail-label">Event</span>
                    <span className="detail-value">Friendsmass</span>
                    <span className="detail-sub">Annual Christmas Party</span>
                  </div>

                  <div className="detail-tile">
                    <div className="detail-icon-circle detail-icon-circle--green">
                      <Calendar size={22} aria-hidden="true" />
                    </div>
                    <span className="detail-label">Date</span>
                    <span className="detail-value">Coming Soon</span>
                    <span className="detail-sub">To Be Announced</span>
                  </div>

                  <div className="detail-tile">
                    <div className="detail-icon-circle detail-icon-circle--gold">
                      <MapPin size={22} aria-hidden="true" />
                    </div>
                    <span className="detail-label">Venue</span>
                    <span className="detail-value">Coming Soon</span>
                    <span className="detail-sub">To Be Announced</span>
                  </div>
                </div>

                <div className="festive-divider" aria-hidden="true">
                  <StarOrnamentIcon size={26} />
                </div>

                <RSVPForm />
              </article>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="home-wheel-cta">
          <Link to="/wheel" className="home-wheel-link">
            <Gift size={16} aria-hidden="true" />
            <span>Already accepted? Spin the Gift Exchange Wheel</span>
          </Link>
        </div>

        <footer className="invitation-footer">
          <p>Made with holiday cheer for Friendsmass</p>
        </footer>
      </main>
    </div>
  );
}
