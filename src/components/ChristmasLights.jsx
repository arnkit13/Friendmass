const BULB_COLORS = ['red', 'gold', 'green', 'white'];

export default function ChristmasLights({ count = 18 }) {
  const bulbs = Array.from({ length: count }, (_, i) => ({
    id: i,
    color: BULB_COLORS[i % BULB_COLORS.length],
    delay: `${(i % 4) * 0.45}s`,
    drop: i % 2 === 0 ? 4 : 10,
  }));

  return (
    <div className="lights-garland" aria-hidden="true">
      <div className="lights-wire">
        {bulbs.map((bulb) => (
          <div
            key={bulb.id}
            className="light-bulb-wrap"
            style={{ marginTop: `${bulb.drop}px` }}
          >
            <span className="light-socket" />
            <span
              className={`light-bulb light-bulb--${bulb.color}`}
              style={{ animationDelay: bulb.delay }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
