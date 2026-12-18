import { useState } from 'react';
import { motion } from 'framer-motion';
import { MailOpen, Sparkles, Star } from 'lucide-react';

export default function InvitationEnvelope({ onOpen }) {
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    if (isOpening) return;
    setIsOpening(true);
    setTimeout(() => {
      onOpen();
    }, 650);
  };

  return (
    <motion.div
      className="envelope-stage"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -20 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <motion.div
        className="envelope-wrapper"
        whileHover={{ y: -4 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <div className="envelope-body">
          <div className="envelope-ribbon-v" aria-hidden="true" />

          {/* Top Flap */}
          <motion.div
            className="envelope-flap"
            animate={
              isOpening
                ? { rotateX: -175, opacity: 0.85 }
                : { rotateX: 0, opacity: 1 }
            }
            transition={{ duration: 0.55, ease: 'easeInOut' }}
          />

          {/* Side & Bottom Pockets */}
          <div className="envelope-pocket-left" aria-hidden="true" />
          <div className="envelope-pocket-right" aria-hidden="true" />
          <div className="envelope-pocket-bottom" aria-hidden="true" />

          {/* Wax Seal */}
          <motion.div
            className="envelope-wax-seal"
            animate={
              isOpening
                ? { scale: 0.7, opacity: 0 }
                : { scale: [1, 1.06, 1] }
            }
            transition={
              isOpening
                ? { duration: 0.3 }
                : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            aria-hidden="true"
          >
            <Star size={28} fill="currentColor" />
          </motion.div>

          <div className="envelope-label-preview">
            For You — Friendsmass 2026
          </div>
        </div>
      </motion.div>

      <motion.button
        type="button"
        className="open-invitation-btn"
        onClick={handleOpenClick}
        disabled={isOpening}
        animate={
          isOpening
            ? { scale: 0.97, opacity: 0.8 }
            : { scale: [1, 1.03, 1] }
        }
        transition={
          isOpening
            ? { duration: 0.2 }
            : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        <MailOpen size={20} aria-hidden="true" />
        <span>{isOpening ? 'OPENING...' : 'OPEN YOUR INVITATION'}</span>
        <Sparkles size={18} aria-hidden="true" />
      </motion.button>
    </motion.div>
  );
}
