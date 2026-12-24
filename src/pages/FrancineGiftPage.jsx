import { motion } from 'framer-motion';
import { Gamepad2 } from 'lucide-react';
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

function RobuxCoinIcon({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon
        points="32,6 54,19 54,45 32,58 10,45 10,19"
        fill="#00B06F"
        stroke="#7CFFC4"
        strokeWidth="3"
      />
      <rect x="24" y="24" width="16" height="16" rx="3" fill="#FFF8E9" />
    </svg>
  );
}

export default function FrancineGiftPage() {
  return (
    <div className="gift-page--roblox">
      <Snowfall count={26} />
      <FloatingFaceStickers
        images={['/images/FRANCINE.jpeg', '/images/francine 2.png']}
        alt="Francine"
        count={30}
        borderColor="#7CFFC4"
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
          <div className="roblox-badge">
            <Gamepad2 size={16} aria-hidden="true" />
            <span>Roblox Christmas Edition</span>
          </div>
          <h1 className="roblox-title">FRANCINE&apos;S ROBUX WHEEL</h1>
          <p className="hero-subtitle">
            Holiday cheer, blocky vibes, and a special Robux surprise!
          </p>

          <div className="festive-ornaments-row" aria-hidden="true">
            <ChristmasTreeIcon size={38} />
            <RobuxCoinIcon size={38} />
            <GiftBoxIcon size={36} />
          </div>
        </motion.header>

        <motion.div
          className="revealed-card-wrap"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <article className="roblox-card">
            <div className="gift-showcase-wrap">
              <img
                src="/images/roblox-christmas.svg"
                alt="Roblox Christmas character with Robux coins and Christmas tree"
                className="gift-showcase-img"
              />
            </div>
            <PrizeWheel
              theme="roblox"
              recipientName="Francine"
              prizeLabel="200 Robux!"
              prizeSubtext="Merry Christmas! Enjoy your Robux gift!"
              spinButtonText="SPIN FOR ROBUX"
            />
          </article>
        </motion.div>

        <footer className="invitation-footer">
          <p>Made with Christmas magic for Francine</p>
        </footer>
      </main>
    </div>
  );
}
