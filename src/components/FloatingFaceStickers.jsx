import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

function getViewportTier() {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth <= 600) return 'phone';
  if (window.innerWidth <= 1024) return 'tablet';
  return 'desktop';
}

export default function FloatingFaceStickers({
  imageSrc,
  images,
  alt = 'Floating sticker',
  count = 30,
  borderColor = '#E5BD65',
}) {
  const shouldReduceMotion = useReducedMotion();
  const [tier, setTier] = useState(getViewportTier);

  useEffect(() => {
    const handleResize = () => setTier(getViewportTier());
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  const imageList = images && images.length > 0 ? images : imageSrc ? [imageSrc] : [];

  const stickers = useMemo(() => {
    const cols = tier === 'phone' ? 4 : tier === 'tablet' ? 5 : 6;
    const activeCount = tier === 'phone' ? Math.min(count, 20) : count;
    const rows = Math.ceil(activeCount / cols);
    const minSize = tier === 'phone' ? 68 : tier === 'tablet' ? 92 : 110;
    const sizeRange = tier === 'phone' ? 36 : tier === 'tablet' ? 44 : 60;

    return Array.from({ length: activeCount }, (_, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const seed = (index * 73 + 29) % 100;
      const seed2 = (index * 41 + 13) % 100;

      const cellWidth = 90 / cols;
      const cellHeight = 86 / rows;
      const left = 2 + col * cellWidth + (seed / 100) * (cellWidth * 0.8);
      const top = 3 + row * cellHeight + (seed2 / 100) * (cellHeight * 0.8);

      const size = minSize + (seed % sizeRange);
      const duration = 4.2 + (seed % 5) * 0.7;
      const delay = (index % 7) * 0.35;
      const tilt = (index % 2 === 0 ? 1 : -1) * (8 + (seed % 14));

      return {
        id: index,
        left: `${left.toFixed(1)}%`,
        top: `${top.toFixed(1)}%`,
        size,
        duration,
        delay,
        tilt,
      };
    });
  }, [count, tier]);

  if (shouldReduceMotion || imageList.length === 0) {
    return null;
  }

  return (
    <div className="floating-stickers-layer" aria-hidden="true">
      {stickers.map((item, idx) => (
        <motion.div
          key={item.id}
          className="floating-sticker"
          style={{
            left: item.left,
            top: item.top,
            width: `${item.size}px`,
            height: `${item.size}px`,
            borderColor,
          }}
          initial={{ scale: 0, opacity: 0, rotate: -item.tilt }}
          animate={{
            scale: [0.85, 1.12, 0.95, 1.06, 0.85],
            opacity: [0.55, 0.92, 0.75, 0.92, 0.55],
            y: [0, -22, 8, -16, 0],
            rotate: [-item.tilt, item.tilt, -item.tilt * 0.6, item.tilt, -item.tilt],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <img
            src={imageList[idx % imageList.length]}
            alt={alt}
            className="floating-sticker-img"
          />
        </motion.div>
      ))}
    </div>
  );
}
