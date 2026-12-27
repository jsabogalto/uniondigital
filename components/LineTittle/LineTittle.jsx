
export default function LineTitle({ className = "" }) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 8"
        preserveAspectRatio="none"
        className={`block h-4 w-full overflow-visible ${className}`}
      >
        <path
          d="M2 4.6C90 3.2 170 5.4 260 4.3S430 3 525 4.7S705 5.7 805 4.1S945 3.3 998 4.4"
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }