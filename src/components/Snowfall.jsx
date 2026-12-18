import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const FLAKE_SYMBOLS = ['❄', '❅', '❆', '•'];

export default function Snowfall({ count = 28 }) {
  const shouldReduceMotion = useReducedMotion();

  const flakes = useMemo(() => {
    return Array.from({ length: count }, (_, index) => {
      const seed = (index * 37 + 13) % 100;
      const left = ((index * 100) / count + (seed % 7)) % 100;
      const size = 10 + (seed % 14);
      const duration = 9 + (seed % 10);
      const delay = (index % 8) * -1.4;
      const drift = (index % 2 === 0 ? 1 : -1) * (18 + (seed % 26));
      const opacity = 0.35 + ((seed % 50) / 100);
      const symbol = FLAKE_SYMBOLS[index % FLAKE_SYMBOLS.length];

      return {
        id: index,
        left: `${left.toFixed(2)}%`,
        size,
        duration,
        delay,
        drift,
        opacity,
        symbol,
      };
    });
  }, [count]);

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div className="snowfall-layer" aria-hidden="true">
      {flakes.map((flake) => (
        <motion.span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            fontSize: `${flake.size}px`,
            opacity: flake.opacity,
          }}
          initial={{ y: '-8vh', x: 0, rotate: 0 }}
          animate={{
            y: '108vh',
            x: [0, flake.drift, -flake.drift * 0.6, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {flake.symbol}
        </motion.span>
      ))}
    </div>
  );
}
