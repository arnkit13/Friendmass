import { motion } from 'framer-motion';
import { CupSoda } from 'lucide-react';
import Snowfall from '../components/Snowfall';
import ChristmasLights from '../components/ChristmasLights';
import MusicPlayer from '../components/MusicPlayer';
import PrizeWheel from '../components/PrizeWheel';
import FloatingFaceStickers from '../components/FloatingFaceStickers';
import {
  ChristmasTreeIcon,
  GiftBoxIcon,
} from '../components/FestiveIllustrations';
import '../styles/invitation.css';
import '../styles/gift-themes.css';

function BobaChristmasIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="30" y="6" width="5" height="14" rx="2" fill="#C62835" />
      <path d="M18 20H46L42 54C41.7 56.3 39.8 58 37.5 58H26.5C24.2 58 22.3 56.3 22 54L18 20Z" fill="#E8C39E" stroke="#8C5230" strokeWidth="2.5" />
      <rect x="15" y="16" width="34" height="6" rx="3" fill="#FFF8E9" stroke="#8C5230" strokeWidth="2" />
      <circle cx="26" cy="48" r="3" fill="#3E2214" />
      <circle cx="33" cy="50" r="3" fill="#3E2214" />
      <circle cx="38" cy="46" r="3" fill="#3E2214" />
      <circle cx="29" cy="41" r="2.5" fill="#3E2214" />
    </svg>
  );
}

export default function MilesGiftPage() {
  return (
    <div className="gift-page--boba">
      <Snowfall count={26} />
      <FloatingFaceStickers
        images={['/images/MILES.jpeg', '/images/miles 2.png']}
        alt="Miles"
        count={30}
        borderColor="#E5BD65"
      />
      <ChristmasLights count={18} />
      <MusicPlayer />

      <main className="invitation-container">
        <motion.header
          className="hero-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="boba-badge">
            <CupSoda size={16} aria-hidden="true" />
            <span>Boba Milk Tea Christmas</span>
          </div>
          <h1 className="boba-title">MILES&apos;S BOBA WHEEL</h1>
          <p className="hero-subtitle">
            Sweet pearls, warm holiday vibes, and a cozy milk tea treat!
          </p>

          <div className="festive-ornaments-row" aria-hidden="true">
            <ChristmasTreeIcon size={38} />
            <BobaChristmasIcon size={40} />
            <GiftBoxIcon size={36} />
          </div>
        </motion.header>

        <motion.div
          className="revealed-card-wrap"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <article className="boba-card">
            <div className="gift-showcase-wrap">
              <img
                src="/images/boba-christmas.svg"
                alt="Christmas boba milk tea cup with tapioca pearls and candy cane"
                className="gift-showcase-img"
              />
            </div>
            <PrizeWheel
              theme="boba"
              recipientName="Miles"
              options={[
                '1 Milk Tea',
                '2 Milk Tea',
                'Milk Tea + Fries',
                'Tea + Fries & Burger',
                'No Budget Limit',
              ]}
              targetOption="1 Milk Tea"
              prizeLabel="1 Milk Tea!"
              prizeSubtext="Merry Christmas! Enjoy your 1 Milk Tea treat!"
              spinButtonText="SPIN FOR BOBA"
            />
          </article>
        </motion.div>

        <footer className="invitation-footer">
          <p>Made with Christmas magic for Miles</p>
        </footer>
      </main>
    </div>
  );
}
