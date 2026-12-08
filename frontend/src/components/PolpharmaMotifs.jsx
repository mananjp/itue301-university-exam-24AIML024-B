/**
 * Shared Polpharma Biologics-inspired SVG geometric primitives & icons
 * crafted with clean viewBoxes, non-scaling hairline strokes, and currentColor inheritance.
 */

export function MediSlotMark({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="8"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="1.25"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M18 32C10.268 32 4 25.732 4 18C4 10.268 10.268 4 18 4C25.732 4 32 10.268 32 18C32 25.732 25.732 32 18 32ZM15.628 29.384C16.945 30.701 19.08 30.701 20.397 29.384L29.374 20.408C30.69 19.091 30.69 16.956 29.374 15.639L20.397 6.662C19.081 5.345 16.945 5.345 15.628 6.662L6.652 15.639C5.335 16.956 5.335 19.091 6.652 20.408L15.628 29.384Z"
        fill="#16ABA9"
      />
      <circle cx="18" cy="18" r="3.4" fill="currentColor" />
    </svg>
  );
}

export function ArrowRightSvg({ className = 'pb-arrow-svg', size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.125 10L16.875 10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.25 15.625L16.875 10L11.25 4.375"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowDownSvg({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 3.125V16.875"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.375 11.25L10 16.875L15.625 11.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Signature Polpharma 2x2 pulsing cellular dots.
 */
export function DotPulseCluster({ light = false }) {
  return (
    <span className={`pb-dot-grid ${light ? 'is-light' : ''}`} aria-hidden="true">
      <span className="pb-dot-grid__dot" />
      <span className="pb-dot-grid__dot" />
      <span className="pb-dot-grid__dot" />
      <span className="pb-dot-grid__dot" />
    </span>
  );
}

/**
 * Signature Polpharma SVG #49 pinched organic connector between adjacent selector pills.
 */
export function PinchedConnectorSvg({ className = '' }) {
  return (
    <svg
      viewBox="0 0 42 41"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pb-pinched-connector ${className}`}
      aria-hidden="true"
    >
      <path
        d="M42 0.5H40.9871C35.3077 0.5 30.054 3.5107 27.1826 8.41077L26.1767 10.1274C23.8589 14.0828 18.1411 14.0828 15.8233 10.1274L14.8174 8.41077C11.946 3.5107 6.69229 0.5 1.01291 0.5H0"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path
        d="M42 40.5H40.9871C35.3077 40.5 30.054 37.4893 27.1826 32.5892L26.1767 30.8726C23.8589 26.9172 18.1411 26.9172 15.8233 30.8726L14.8174 32.5892C11.946 37.4893 6.69229 40.5 1.01291 40.5H0"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * Signature Polpharma SVG #56 circle with 45-degree rotated rounded-square aperture.
 */
export function DiamondApertureBadge({ size = 56, color = '#16ABA9', children }) {
  return (
    <span
      className="pb-diamond-aperture"
      style={{ width: size, height: size }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pb-diamond-aperture__bg"
        aria-hidden="true"
      >
        <path
          d="M28 56C12.536 56 0 43.464 0 28C0 12.536 12.536 0 28 0C43.464 0 56 12.536 56 28C56 43.464 43.464 56 28 56ZM23.2568 50.7676C25.8907 53.4014 30.161 53.4014 32.7949 50.7676L50.7471 32.8154C53.381 30.1815 53.3809 25.9113 50.7471 23.2773L32.7949 5.32422C30.1611 2.69056 25.8907 2.6906 23.2568 5.32422L5.30469 23.2773C2.6708 25.9112 2.67079 30.1815 5.30469 32.8154L23.2568 50.7676Z"
          fill={color}
        />
      </svg>
      <span className="pb-diamond-aperture__inner">{children}</span>
    </span>
  );
}

/**
 * Polpharma SVG #2 glowing radial orb CTA button.
 */
export function GlowOrbCue({ onClick, label = 'Explore platform' }) {
  return (
    <button
      type="button"
      className="pb-glow-orb-btn"
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <svg
        width="60"
        height="60"
        viewBox="0 0 61 61"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pb-glow-orb-svg"
        aria-hidden="true"
      >
        <defs>
          <radialGradient
            id="pbGlow0"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(30.3869 30.002) scale(30)"
          >
            <stop stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="white" />
          </radialGradient>
          <radialGradient
            id="pbGlow1"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(30.3869 30.002) scale(30)"
          >
            <stop offset="0.86" stopOpacity="0" />
            <stop offset="0.96" stopOpacity="0.25" />
          </radialGradient>
          <radialGradient
            id="pbGlow2"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(30.394 30.002) scale(29.9929)"
          >
            <stop offset="0.95" stopColor="white" stopOpacity="0" />
            <stop offset="1" stopColor="white" />
          </radialGradient>
        </defs>
        <circle
          cx="30.387"
          cy="30.002"
          r="29.5"
          fill="url(#pbGlow0)"
          fillOpacity="0.22"
          className="pb-glow-layer"
        />
        <circle
          cx="30.387"
          cy="30.002"
          r="29.5"
          fill="url(#pbGlow1)"
          fillOpacity="0.12"
        />
        <circle
          cx="30.387"
          cy="30.002"
          r="29.5"
          fill="url(#pbGlow2)"
          fillOpacity="0.22"
          className="pb-glow-layer"
        />
        <circle
          cx="30.387"
          cy="30.002"
          r="29.5"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="1"
        />
      </svg>
      <span className="pb-glow-orb-arrow">
        <ArrowDownSvg size={18} />
      </span>
    </button>
  );
}

/**
 * Polpharma circular rotating-diamond CTA button (.elipse-cta).
 */
export function ElipseDiamondCta({ label = 'More', variant = 'mint', onClick, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`pb-elipse-cta ${variant === 'glass' ? 'is-glass' : ''}`}
    >
      <span className="pb-elipse-cta__square" aria-hidden="true" />
      <span className="pb-elipse-cta__content">
        <span>{label}</span>
        <ArrowRightSvg size={16} className="pb-elipse-cta__icon" />
      </span>
    </button>
  );
}

/**
 * Polpharma double-bracketed section header dividers (.header_dividers-top / bottom).
 */
export function HeaderBracketDividers({ inverted = false, dark = false }) {
  return (
    <div
      className={`pb-header-dividers ${inverted ? 'is-bottom' : 'is-top'} ${
        dark ? 'is-dark' : ''
      }`}
      aria-hidden="true"
    >
      <span className="pb-header-divider" />
      <span className="pb-header-divider" />
    </div>
  );
}

/**
 * Polpharma tall side bracket SVGs (SVG #4 / #5) for hero metrics & panels.
 */
export function SideBracketSvg({ side = 'left', className = '' }) {
  return (
    <svg
      width="21"
      height="100%"
      viewBox="0 0 21 245"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
      className={`pb-side-bracket ${className}`}
      aria-hidden="true"
    >
      {side === 'left' ? (
        <path
          d="M20 2H10C5.58172 2 2 5.58172 2 10V235C2 239.418 5.58172 243 10 243H20"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M1 2H11C15.4183 2 19 5.58172 19 10V235C19 239.418 15.4183 243 11 243H1"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

/**
 * Polpharma SVG #12 circular progress ring rotated -90deg.
 */
export function ProgressRingSvg({ progress = 0.25, size = 340, centerLabel, centerCaption }) {
  const radius = 152;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const offset = circumference * (1 - clamped);

  return (
    <div
      className="pb-ring-stage"
      style={{ maxWidth: size, maxHeight: size }}
    >
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pb-ring-svg"
        aria-hidden="true"
      >
        <circle
          cx="160"
          cy="160"
          r={radius}
          className="pb-ring-track"
        />
        <circle
          cx="160"
          cy="160"
          r={radius}
          className="pb-ring-progress"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="pb-ring-diamond" aria-hidden="true" />
      <div className="pb-ring-core">
        {centerCaption && <span className="pb-ring-caption">{centerCaption}</span>}
        {centerLabel && <div className="pb-ring-title">{centerLabel}</div>}
      </div>
    </div>
  );
}

export function CheckMarkSvg({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M15.7656 1.41406L6.05859 11.1211C5.66807 11.5116 5.03506 11.5116 4.64453 11.1211L0 6.47656L1.41406 5.0625L5.35156 9L14.3516 0L15.7656 1.41406Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CellularIconSvg({ size = 24 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 29 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.377 4.2453C20.9009 4.2453 21.3264 4.67081 21.3264 5.19476C21.3264 5.7187 20.9009 6.14421 20.377 6.14421C19.853 6.14421 19.4275 5.7187 19.4275 5.19476C19.4291 4.67081 19.853 4.2453 20.377 4.2453ZM20.631 12.5141C21.4503 13.7367 22.4871 14.1114 23.8335 13.2842C23.8779 13.7446 23.889 14.2146 23.8652 14.6909C23.6001 19.9558 19.1179 24.0092 13.853 23.7441C8.58975 23.4774 4.53631 18.9952 4.80146 13.7319C5.06502 8.46705 9.70275 4.36914 14.966 4.63429C14.4992 6.09499 14.8946 7.39216 16.0822 7.83355C15.0057 11.2916 17.4095 13.5541 20.631 12.5141ZM9.55668 11.833C10.3458 11.833 10.984 12.4729 10.984 13.2604C10.984 14.0479 10.3442 14.6877 9.55668 14.6877C8.76758 14.6877 8.12932 14.0479 8.12932 13.2604C8.12932 12.4729 8.76917 11.833 9.55668 11.833ZM14.0531 13.6525C14.5072 13.6525 14.8755 14.0209 14.8755 14.475C14.8755 14.9291 14.5072 15.2974 14.0531 15.2974C13.599 15.2974 13.2307 14.9291 13.2307 14.475C13.2291 14.0209 13.5974 13.6525 14.0531 13.6525ZM10.4839 17.0407C11.038 17.0407 11.4873 17.4901 11.4873 18.0442C11.4873 18.5983 11.038 19.0476 10.4839 19.0476C9.92979 19.0476 9.48047 18.5983 9.48047 18.0442C9.48047 17.4885 9.92979 17.0407 10.4839 17.0407ZM12.6464 9.36252C13.0814 9.36252 13.4323 9.715 13.4323 10.1484C13.4323 10.5835 13.0798 10.9344 12.6464 10.9344C12.2113 10.9344 11.8605 10.5819 11.8605 10.1484C11.8605 9.715 12.2129 9.36252 12.6464 9.36252ZM16.9173 17.3916C17.6461 17.3916 18.2352 17.9823 18.2352 18.7094C18.2352 19.4382 17.6445 20.0272 16.9173 20.0272C16.1886 20.0272 15.5995 19.4366 15.5995 18.7094C15.5995 17.9823 16.1902 17.3916 16.9173 17.3916ZM19.6927 7.91293C20.1817 7.91293 20.5786 8.30986 20.5786 8.79888C20.5786 9.2879 20.1817 9.68483 19.6927 9.68483C19.2037 9.68483 18.8067 9.2879 18.8067 8.79888C18.8067 8.30986 19.2037 7.91293 19.6927 7.91293Z"
        fill="currentColor"
      />
    </svg>
  );
}
