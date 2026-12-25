import type { ReactNode } from 'react';
import { HeartShape } from './Shapes';
import './Envelope.css';

interface EnvelopeProps {
  open: boolean;
  /** What peeks out on the paper inside. */
  children?: ReactNode;
}

export function Envelope({ open, children }: EnvelopeProps) {
  return (
    <span className="envelope" data-open={open} aria-hidden="true">
      <span className="envelope__back" />
      <span className="envelope__paper">{children}</span>
      <svg className="envelope__front" viewBox="0 0 320 210" preserveAspectRatio="none">
        <defs>
          <linearGradient id="envelope-side" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cdbcf0" />
            <stop offset="1" stopColor="#a78fdb" />
          </linearGradient>
          <linearGradient id="envelope-bottom" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9ccf5" />
            <stop offset="1" stopColor="#b7a1e6" />
          </linearGradient>
        </defs>
        <path d="M0 14 160 118 320 14V198a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12Z" fill="url(#envelope-side)" />
        <path d="M4 206 146 98a24 24 0 0 1 28 0L316 206a12 12 0 0 1-8 4H12a12 12 0 0 1-8-4Z" fill="url(#envelope-bottom)" stroke="#fff9f3" strokeOpacity=".45" />
      </svg>
      <span className="envelope__flap">
        <svg viewBox="0 0 320 132" preserveAspectRatio="none">
          <path d="M12 0H308a12 12 0 0 1 8 20L174 126a24 24 0 0 1-28 0L4 20A12 12 0 0 1 12 0Z" fill="#c9b7ef" stroke="#fff9f3" strokeOpacity=".5" />
        </svg>
      </span>
      <span className="envelope__seal">
        <HeartShape />
      </span>
    </span>
  );
}
