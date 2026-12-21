export default function Tachometer() {
  return (
    <div className="tach" role="status" aria-label="Loading 3D showroom">
      <svg viewBox="0 0 180 110" aria-hidden="true">
        <path
          d="M14 90 A76 76 0 0 1 166 90"
          stroke="#555860"
          fill="none"
          strokeWidth="6"
          strokeDasharray="2 5"
        />
        <path
          d="M143.7 36.3 A76 76 0 0 1 166 90"
          stroke="#ff392d"
          strokeWidth="6"
          fill="none"
          strokeDasharray="2 5"
        />
        <path className="needle" fill="#ff392d" d="M90 94 20 90 90 86Z" />
        <circle cx="90" cy="90" r="5" fill="white" />
      </svg>
      <strong>
        <img src="/mark.svg" alt="" />
        Endura Drive
      </strong>
    </div>
  )
}
