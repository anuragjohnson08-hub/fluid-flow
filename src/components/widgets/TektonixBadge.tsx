import { useEffect, useRef, useState } from 'react';

interface TektonixBadgeProps {
  onNavigateFooter?: () => void;
}

export function TektonixBadge({ onNavigateFooter }: TektonixBadgeProps) {
  const [visible, setVisible] = useState(true);
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!visible) return null;

  const handleDismiss = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (closing) return;
    setClosing(true);
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240;
    closeTimerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, delay);
  };

  return (
    <aside
      id="tektonix-badge"
      data-testid="tektonix-badge"
      role="complementary"
      dir="ltr"
      lang="en"
      aria-label="Made under Tektonix"
      className={closing ? 'closing' : undefined}
    >
      <a
        id="tektonix-badge-cta"
        data-testid="tektonix-badge-cta"
        href="#footer"
        aria-label="Made under Tektonix — jump to footer attribution"
        onClick={(e) => {
          if (onNavigateFooter) {
            e.preventDefault();
            onNavigateFooter();
          }
        }}
      >
        <span id="tektonix-badge-text">Made under</span>
        <span id="tektonix-badge-brand">
          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="tektonix-badge-mark"
          >
            <rect
              x="1.5"
              y="1.5"
              width="13"
              height="13"
              rx="3"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
              fill="#0d0d0d"
            />
            <path
              d="M4.25 5.25H11.75M8 5.25V11.25"
              stroke="#FCFBF8"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <span className="tektonix-badge-wordmark">Tektonix</span>
        </span>
      </a>

      <span id="tektonix-badge-divider" aria-hidden="true" />

      <button
        id="tektonix-badge-close"
        data-testid="tektonix-badge-close"
        aria-label="Dismiss Tektonix badge"
        title="Dismiss"
        type="button"
        onClick={handleDismiss}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          fill="none"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="M10.646 4.646a.5.5 0 1 1 .707.708L8.707 8l2.646 2.646a.5.5 0 1 1-.707.707L8 8.707l-2.646 2.646a.5.5 0 1 1-.708-.707L7.293 8 4.646 5.354a.5.5 0 1 1 .708-.708L8 7.293l2.646-2.647Z" />
        </svg>
      </button>
    </aside>
  );
}
