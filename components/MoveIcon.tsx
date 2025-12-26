
import React from 'react';
import { Move } from '../types';

interface MoveIconProps {
  move: Move | null;
  className?: string;
  size?: number;
}

export const MoveIcon: React.FC<MoveIconProps> = ({ move, className = "", size = 48 }) => {
  if (!move) return <div style={{ width: size, height: size }} />;

  switch (move) {
    case Move.ROCK:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 11v-3a1 1 0 0 1 1 -1h1a1 1 0 0 1 1 1v3" />
          <path d="M10 11v-4a1 1 0 0 1 1 -1h1a1 1 0 0 1 1 1v4" />
          <path d="M13 11v-5a1 1 0 0 1 1 -1h1a1 1 0 0 1 1 1v5" />
          <path d="M16 11v-2a1 1 0 0 1 1 -1h1a1 1 0 0 1 1 1v7a4 4 0 0 1 -4 4h-3a5 5 0 0 1 -5 -5v-4.5a1.5 1.5 0 0 1 3 0v.5" />
        </svg>
      );
    case Move.PAPER:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
          <path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
          <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </svg>
      );
    case Move.SCISSORS:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 15l12-12" />
          <circle cx="6" cy="18" r="3" />
          <path d="M14.5 12.5l3.5 3.5" />
          <circle cx="6" cy="6" r="3" />
          <path d="M18 15l-12-12" />
        </svg>
      );
    default:
      return null;
  }
};
