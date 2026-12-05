// Kinetic rolling-text button/link (Framer-style dual-layer hover roll).
export default function RollingLabel({ children, arrow }) {
  return (
    <>
      <span className="roll-text" aria-hidden="true">
        <span className="roll-text__track">
          <span>{children}</span>
          <span className="roll-text__clone">{children}</span>
        </span>
      </span>
      <span className="sr-only">{children}</span>
      {arrow && (
        <span className="roll-arrow" aria-hidden="true">
          <span className="roll-arrow__track">
            <span>{arrow}</span>
            <span>{arrow}</span>
          </span>
        </span>
      )}
    </>
  );
}
