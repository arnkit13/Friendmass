import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, RotateCw } from 'lucide-react';

const DEFAULT_PRIZE_OPTIONS = ['10k', '500', '1000', '1500', '5000', '200'];
const DEFAULT_TARGET_PRIZE = '200';

const ROBLOX_PALETTE = [
  { bg: '#C62835', text: '#FFF8E9' },
  { bg: '#00B06F', text: '#FFFFFF' },
  { bg: '#1F364A', text: '#7CFFC4' },
  { bg: '#E5BD65', text: '#1A241E' },
  { bg: '#174B35', text: '#FFF8E9' },
  { bg: '#008A56', text: '#FFFFFF' },
];

const BOBA_PALETTE = [
  { bg: '#8C5230', text: '#FFF8E9' },
  { bg: '#E5BD65', text: '#2B170D' },
  { bg: '#C62835', text: '#FFF8E9' },
  { bg: '#D49B54', text: '#2B170D' },
  { bg: '#174B35', text: '#FFF8E9' },
  { bg: '#5A3521', text: '#F9E5AC' },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M', cx, cy,
    'L', start.x, start.y,
    'A', r, r, 0, largeArc, 0, end.x, end.y,
    'Z',
  ].join(' ');
}

export default function PrizeWheel({
  theme = 'roblox',
  recipientName,
  options = DEFAULT_PRIZE_OPTIONS,
  targetOption = DEFAULT_TARGET_PRIZE,
  prizeLabel,
  prizeSubtext,
  spinButtonText = 'SPIN THE WHEEL',
}) {
  const [showNoteModal, setShowNoteModal] = useState(true);
  const [understood, setUnderstood] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isUnwrapping, setIsUnwrapping] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const isRoblox = theme === 'roblox';
  const palette = isRoblox ? ROBLOX_PALETTE : BOBA_PALETTE;

  const slices = useMemo(() => {
    const sliceAngle = 360 / options.length;
    return options.map((label, index) => {
      const startAngle = index * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      return {
        label,
        startAngle,
        endAngle,
        midAngle,
        color: palette[index % palette.length],
      };
    });
  }, [options, palette]);

  const handleSpin = () => {
    if (isSpinning || isUnwrapping) return;

    setShowResult(false);
    setIsSpinning(true);

    const targetIndex = Math.max(0, options.indexOf(targetOption));
    const sliceAngle = 360 / options.length;
    const targetMidAngle = targetIndex * sliceAngle + sliceAngle / 2;
    const desiredMod = (360 - targetMidAngle + 360) % 360;

    setRotation((prev) => {
      const currentMod = ((prev % 360) + 360) % 360;
      const deltaToDesired = (desiredMod - currentMod + 360) % 360;
      return prev + 360 * 6 + deltaToDesired;
    });

    setTimeout(() => {
      setIsSpinning(false);
      setIsUnwrapping(true);
      setTimeout(() => {
        setIsUnwrapping(false);
        setShowResult(true);
      }, 1150);
    }, 4300);
  };

  const handleReset = () => {
    setShowResult(false);
  };

  return (
    <div className={isRoblox ? 'roblox-card-inner' : 'boba-card-inner'}>
      <AnimatePresence>
        {showNoteModal && (
          <motion.div
            className="gift-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gift-note-title"
          >
            <motion.div
              className={`gift-modal-card ${
                isRoblox ? 'gift-modal-card--roblox' : 'gift-modal-card--boba'
              }`}
              initial={{ opacity: 0, scale: 0.9, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ duration: 0.25 }}
            >
              <h3 id="gift-note-title" className="gift-modal-title">
                Quick Christmas Note!
              </h3>
              <p className="gift-modal-text">
                Whatever the wheel lands on, that will be your Christmas gift!
              </p>

              <label className="gift-modal-checkbox-row">
                <input
                  type="checkbox"
                  checked={understood}
                  onChange={(e) => setUnderstood(e.target.checked)}
                />
                <span>I understand — whatever it lands on is my gift!</span>
              </label>

              <button
                type="button"
                className={isRoblox ? 'roblox-spin-btn' : 'boba-spin-btn'}
                style={{ width: '100%' }}
                disabled={!understood}
                onClick={() => setShowNoteModal(false)}
              >
                Continue to Wheel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="gift-wheel-header">
        <h2 className="gift-wheel-heading">
          Merry Christmas, {recipientName}!
        </h2>
        <p className="gift-wheel-sub">
          Spin the wheel to unwrap your Christmas gift!
        </p>
      </div>

      {isUnwrapping ? (
        <motion.div
          className="wheel-unwrapping-stage"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="unwrap-gift-box"
            animate={{
              rotate: [0, -8, 8, -10, 10, 0],
              scale: [1, 1.06, 1.06, 1.12, 1.18, 0.92],
            }}
            transition={{ duration: 1.05, ease: 'easeInOut' }}
          >
            <motion.div
              className="unwrap-lid"
              initial={{ y: 0, rotate: 0, opacity: 1 }}
              animate={{ y: -44, rotate: -18, opacity: 0 }}
              transition={{ delay: 0.6, duration: 0.45, ease: 'easeOut' }}
            >
              <div className="unwrap-bow" />
            </motion.div>
            <div className="unwrap-box-body">
              <div className="unwrap-ribbon-v" />
              <div className="unwrap-ribbon-h" />
            </div>
          </motion.div>
          <p className="wheel-unwrap-label">Unwrapping your Christmas gift...</p>
        </motion.div>
      ) : showResult ? (
        <motion.div
          className={isRoblox ? 'roblox-winner-card' : 'boba-winner-card'}
          initial={{ opacity: 0, scale: 0.78, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        >
          <div className="wheel-winner-icon" aria-hidden="true">
            <Gift size={30} />
          </div>
          <p className="wheel-winner-label">You won:</p>
          <p className={isRoblox ? 'roblox-winner-name' : 'boba-winner-name'}>
            {prizeLabel}
          </p>
          <p style={{ fontSize: '0.92rem', opacity: 0.85 }}>{prizeSubtext}</p>

          <button
            type="button"
            className="gift-spin-again-btn"
            onClick={handleReset}
          >
            <RotateCw size={15} aria-hidden="true" />
            <span>Spin Again</span>
          </button>
        </motion.div>
      ) : (
        <>
          <div className="wheel-stage">
            <div className="wheel-pointer" aria-hidden="true" />
            <motion.div
              className="wheel-rotator"
              animate={{ rotate: rotation }}
              transition={{
                duration: 4.2,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <svg
                viewBox="0 0 320 320"
                className="wheel-svg"
                aria-label="Christmas prize wheel"
              >
                <circle
                  cx="160"
                  cy="160"
                  r="156"
                  fill="#E5BD65"
                  stroke={isRoblox ? '#00B06F' : '#8C5230'}
                  strokeWidth="5"
                />
                {slices.map((slice) => {
                  const textPos = polarToCartesian(160, 160, 94, slice.midAngle);
                  const words = slice.label.split(' ');
                  const useTwoLines = !isRoblox && words.length >= 3;
                  const splitAt = Math.ceil(words.length / 2);
                  const line1 = useTwoLines ? words.slice(0, splitAt).join(' ') : slice.label;
                  const line2 = useTwoLines ? words.slice(splitAt).join(' ') : '';
                  const fontSize = isRoblox
                    ? '17'
                    : useTwoLines
                    ? '13'
                    : '15';

                  return (
                    <g key={slice.label}>
                      <path
                        d={describeSlice(
                          160,
                          160,
                          150,
                          slice.startAngle,
                          slice.endAngle
                        )}
                        fill={slice.color.bg}
                        stroke="#FFF8E9"
                        strokeWidth="2.5"
                      />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        fill={slice.color.text}
                        fontSize={fontSize}
                        fontWeight="800"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${slice.midAngle - 90}, ${textPos.x}, ${textPos.y})`}
                      >
                        {useTwoLines ? (
                          <>
                            <tspan x={textPos.x} dy="-0.45em">
                              {line1}
                            </tspan>
                            <tspan x={textPos.x} dy="1.15em">
                              {line2}
                            </tspan>
                          </>
                        ) : (
                          line1
                        )}
                      </text>
                    </g>
                  );
                })}
                <circle
                  cx="160"
                  cy="160"
                  r="24"
                  fill="#FFF8E9"
                  stroke={isRoblox ? '#00B06F' : '#8C5230'}
                  strokeWidth="4"
                />
              </svg>
            </motion.div>
          </div>

          <button
            type="button"
            className={isRoblox ? 'roblox-spin-btn' : 'boba-spin-btn'}
            onClick={handleSpin}
            disabled={isSpinning}
          >
            <Gift size={18} aria-hidden="true" />
            <span>{isSpinning ? 'SPINNING...' : spinButtonText}</span>
          </button>
        </>
      )}
    </div>
  );
}
