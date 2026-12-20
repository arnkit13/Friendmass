import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Gift, Loader2, RotateCw, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const SLICE_COLORS = [
  { bg: '#C62835', text: '#FFF8E9' },
  { bg: '#174B35', text: '#FFF8E9' },
  { bg: '#E5BD65', text: '#1A241E' },
  { bg: '#9E1C27', text: '#FFF8E9' },
  { bg: '#216649', text: '#FFF8E9' },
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

export default function SpinWheel({ guestName, groupType = 'friends' }) {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isUnwrapping, setIsUnwrapping] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [pickedName, setPickedName] = useState('');
  const [revealWinner, setRevealWinner] = useState(false);
  const [error, setError] = useState('');

  const loadCandidates = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !guestName) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: rpcError } = await supabase.rpc(
        'get_wheel_candidates',
        { p_spinner_name: guestName, p_group_type: groupType }
      );

      if (rpcError) throw rpcError;

      const names = Array.isArray(data)
        ? data.map((row) => row.candidate_name).filter(Boolean)
        : [];
      setCandidates(names);
    } catch (err) {
      setError(
        err?.message || 'Could not load wheel names right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [guestName, groupType]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const wheelSlices = useMemo(() => {
    const list = candidates.length > 0 ? candidates : ['Friendsmass'];
    const sliceAngle = 360 / list.length;

    return list.map((name, index) => {
      const startAngle = index * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      const color = SLICE_COLORS[index % SLICE_COLORS.length];

      return {
        name,
        startAngle,
        endAngle,
        midAngle,
        color,
      };
    });
  }, [candidates]);

  const handleSpin = async () => {
    if (isSpinning || revealWinner || !supabase) return;

    setError('');
    setIsSpinning(true);

    try {
      const { data, error: spinError } = await supabase.rpc(
        'spin_wheel_for_guest',
        { p_spinner_name: guestName, p_group_type: groupType }
      );

      if (spinError) throw spinError;

      const result = Array.isArray(data) ? data[0] : data;
      const winner = result?.picked_name;

      if (!winner) {
        setIsSpinning(false);
        setError(
          'No available names to draw yet! Wait for more friends to accept the invitation.'
        );
        return;
      }

      setPickedName(winner);

      // Ensure the winner is in our slice list so the pointer lands on them
      const activeList = candidates.includes(winner)
        ? candidates
        : [...candidates, winner];
      if (!candidates.includes(winner)) {
        setCandidates(activeList);
      }

      const winnerIndex = activeList.indexOf(winner);
      const sliceAngle = 360 / activeList.length;
      const winnerMidAngle = winnerIndex * sliceAngle + sliceAngle / 2;

      // Rotate so winnerMidAngle aligns with top pointer (0 deg)
      const fullSpins = 360 * 6;
      const targetAngle = fullSpins + (360 - winnerMidAngle);
      setRotation((prev) => prev + targetAngle);

      setTimeout(() => {
        setIsSpinning(false);
        setIsUnwrapping(true);
        setTimeout(() => {
          setIsUnwrapping(false);
          setRevealWinner(true);
        }, 1250);
      }, 4300);
    } catch (err) {
      setIsSpinning(false);
      setError(
        err?.message || 'Unable to spin the wheel right now. Please try again.'
      );
    }
  };

  if (loading) {
    return (
      <div className="wheel-box" aria-live="polite">
        <Loader2 size={24} className="icon-spin" aria-hidden="true" />
        <p className="wheel-status-text">Loading gift exchange wheel...</p>
      </div>
    );
  }

  return (
    <div className="wheel-box">
      <h4 className="wheel-title">Friendsmass Gift Exchange Wheel</h4>
      <p className="wheel-subtitle">
        Spin the wheel to draw a friend&apos;s name! Once a name is picked, nobody
        else can draw them.
      </p>

      {error && (
        <div className="rsvp-error-banner" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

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
            transition={{ duration: 1.1, ease: 'easeInOut' }}
          >
            <motion.div
              className="unwrap-lid"
              initial={{ y: 0, rotate: 0, opacity: 1 }}
              animate={{ y: -44, rotate: -18, opacity: 0 }}
              transition={{ delay: 0.65, duration: 0.45, ease: 'easeOut' }}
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
      ) : revealWinner && pickedName ? (
        <motion.div
          className="wheel-winner-card"
          initial={{ opacity: 0, scale: 0.72, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
        >
          <motion.div
            className="wheel-winner-icon"
            initial={{ scale: 0.4, rotate: -25 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 14 }}
            aria-hidden="true"
          >
            <Gift size={30} />
          </motion.div>
          <p className="wheel-winner-label">Unwrapped! You drew:</p>
          <p className="wheel-winner-name">{pickedName}</p>
          <p className="wheel-winner-note">
            Keep it a festive secret! Your draw has been saved.
          </p>
        </motion.div>
      ) : candidates.length === 0 ? (
        <div className="wheel-empty-notice">
          <p>
            No other available names on the wheel yet. Once more friends accept
            the invitation, refresh to spin!
          </p>
          <button
            type="button"
            className="wheel-refresh-btn"
            onClick={loadCandidates}
          >
            <RotateCw size={15} aria-hidden="true" />
            <span>Check Available Names</span>
          </button>
        </div>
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
                aria-label="Gift exchange spinning wheel"
              >
                <defs>
                  <pattern
                    id="wrap-red"
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(35)"
                  >
                    <rect width="16" height="16" fill="#C62835" />
                    <rect width="6" height="16" fill="#9E1C27" />
                    <circle cx="11" cy="8" r="1.8" fill="#E5BD65" />
                  </pattern>
                  <pattern
                    id="wrap-green"
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(-35)"
                  >
                    <rect width="16" height="16" fill="#174B35" />
                    <rect width="6" height="16" fill="#216649" />
                    <circle cx="11" cy="8" r="1.8" fill="#FFF8E9" />
                  </pattern>
                  <pattern
                    id="wrap-gold"
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="16" height="16" fill="#E5BD65" />
                    <rect width="5" height="16" fill="#D4A642" />
                    <circle cx="11" cy="8" r="1.8" fill="#C62835" />
                  </pattern>
                </defs>
                <circle
                  cx="160"
                  cy="160"
                  r="156"
                  fill="#E5BD65"
                  stroke="#9E1C27"
                  strokeWidth="4"
                />
                {wheelSlices.map((slice, index) => {
                  const textPos = polarToCartesian(160, 160, 96, slice.midAngle);
                  const patternIds = ['url(#wrap-red)', 'url(#wrap-green)', 'url(#wrap-gold)'];
                  const sliceFill = patternIds[index % patternIds.length];

                  return (
                    <g key={`${slice.name}-${index}`}>
                      <path
                        d={describeSlice(
                          160,
                          160,
                          150,
                          slice.startAngle,
                          slice.endAngle
                        )}
                        fill={sliceFill}
                        stroke="#FFF8E9"
                        strokeWidth="2.5"
                      />
                      <g
                        transform={`translate(${textPos.x}, ${textPos.y}) rotate(${slice.midAngle})`}
                      >
                        <rect
                          x="-12"
                          y="-10"
                          width="24"
                          height="20"
                          rx="3"
                          fill="#FFF8E9"
                          stroke="#E5BD65"
                          strokeWidth="1.5"
                        />
                        <rect x="-2" y="-10" width="4" height="20" fill="#C62835" />
                        <rect x="-12" y="-2" width="24" height="4" fill="#C62835" />
                      </g>
                    </g>
                  );
                })}
                <circle
                  cx="160"
                  cy="160"
                  r="24"
                  fill="#FFF8E9"
                  stroke="#E5BD65"
                  strokeWidth="4"
                />
              </svg>
            </motion.div>
          </div>

          <button
            type="button"
            className="wheel-spin-btn"
            onClick={handleSpin}
            disabled={isSpinning}
          >
            {isSpinning ? (
              <>
                <Loader2 size={18} className="icon-spin" aria-hidden="true" />
                <span>SPINNING...</span>
              </>
            ) : (
              <>
                <Gift size={18} aria-hidden="true" />
                <span>SPIN THE WHEEL</span>
              </>
            )}
          </button>
        </>
      )}
    </div>
  );
}
