import React, { useEffect, useId, useRef, useState } from 'react';
import type { IllustrationKey } from '../types';

export const AfterSceneLogo: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="AfterScene 홈으로 이동"
    className="inline-flex min-h-[44px] items-center text-[#1F1E1C] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
  >
    <svg width="44" height="24" viewBox="0 0 44 24" fill="currentColor" aria-hidden="true">
      <circle cx="4" cy="17" r="2.7" />
      <circle cx="11" cy="17" r="2.7" />
      <circle cx="11" cy="10" r="2.7" />
      <circle cx="25" cy="13" r="6.6" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <circle cx="35.5" cy="6" r="1.9" />
    </svg>
  </button>
);

export const ArchiveBoxButton: React.FC<{
  count: number;
  onClick: () => void;
  compact?: boolean;
}> = ({ count, onClick, compact = false }) => {
  const [bumping, setBumping] = useState(false);
  const prevCountRef = useRef(count);

  useEffect(() => {
    if (prevCountRef.current !== count) {
      prevCountRef.current = count;
      setBumping(true);
      const timer = window.setTimeout(() => setBumping(false), 500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [count]);

  const sizeClass = compact ? 'h-[48px] w-[48px]' : 'h-[54px] w-[54px]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`저장함 열기 (${count}장)`}
      className={`relative grid ${sizeClass} shrink-0 place-items-center rounded-full bg-[#FBF8F0] text-[#1F1E1C] shadow-[0_6px_16px_-8px_rgba(60,45,0,0.35)] transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="5" rx="1.5" />
        <path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" />
        <path d="M10 13h4" />
      </svg>
      <span
        className={`absolute -top-[3px] -right-[3px] grid h-[23px] min-w-[23px] place-items-center rounded-[12px] border-2 border-[#FBF8F0] bg-[#1F1E1C] px-[6px] text-[12px] font-bold tabular-nums text-white ${
          bumping ? 'badge-bump' : ''
        }`}
      >
        {count}
      </span>
    </button>
  );
};

export const DisclaimerNote: React.FC = () => (
  <p className="relative z-10 mx-[22px] mt-4 flex items-start gap-[7px] text-[12px] leading-[1.5] text-[#55524A]">
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-[1px] shrink-0"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
    <span>AI가 제시한 해석의 한 가능성이며, 정답이 아닙니다.</span>
  </p>
);

export const CardIllustration: React.FC<{ ill: IllustrationKey; title?: string }> = ({
  ill,
}) => {
  const clipId = useId();

  if (ill === 'absurd') {
    return (
      <svg
        viewBox="0 0 240 112"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle cx="44" cy="50" r="20" />
        <circle cx="44" cy="50" r="5" fill="currentColor" />
        <path d="M72 50h32" />
        <path d="M97 43l8 7-8 7" />
        <path d="M118 50h10" />
        <path d="M140 38l-7 24" />
        <path d="M146 50h10" strokeDasharray="2 5" />
        <circle cx="196" cy="50" r="20" strokeDasharray="4 5" />
        <text
          x="196"
          y="57"
          textAnchor="middle"
          fontSize="20"
          fontWeight="800"
          fill="currentColor"
          stroke="none"
        >
          ?
        </text>
        <text
          x="44"
          y="96"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          opacity=".6"
        >
          원인
        </text>
        <text
          x="196"
          y="96"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          opacity=".6"
        >
          결과
        </text>
      </svg>
    );
  }

  if (ill === 'decon') {
    return (
      <svg
        viewBox="0 0 240 112"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="100" y="20" width="24" height="68" />
          </clipPath>
        </defs>
        <rect x="58" y="20" width="66" height="68" rx="12" />
        <rect x="100" y="20" width="66" height="68" rx="12" strokeDasharray="5 5" />
        <g clipPath={`url(#${clipId})`} strokeWidth="1.4" opacity=".75">
          <path d="M96 34l18-18M96 50l30-30M96 66l30-30M96 82l30-30M100 94l26-26M116 94l12-12" />
        </g>
        <text
          x="79"
          y="59"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="currentColor"
          stroke="none"
        >
          내부
        </text>
        <text
          x="146"
          y="59"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="currentColor"
          stroke="none"
        >
          외부
        </text>
        <path d="M112 98v6" opacity=".5" />
        <text
          x="112"
          y="112"
          textAnchor="middle"
          fontSize="10"
          fill="currentColor"
          stroke="none"
          opacity=".6"
        >
          흔들리는 경계
        </text>
      </svg>
    );
  }

  if (ill === 'connot') {
    return (
      <svg
        viewBox="0 0 240 112"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        className="h-full w-full"
        aria-hidden="true"
      >
        <g fontWeight="800" fontSize="34" letterSpacing="2" textAnchor="middle">
          <text x="132" y="76" strokeWidth="1" opacity=".28">
            TEXT
          </text>
          <text x="126" y="70" strokeWidth="1.2" opacity=".55">
            TEXT
          </text>
          <text x="120" y="64" fill="currentColor" stroke="none">
            TEXT
          </text>
        </g>
        <path d="M36 26h18l8 10" strokeWidth="1.4" />
        <text x="34" y="22" fontSize="11" fontWeight="700" fill="currentColor" stroke="none">
          외연
        </text>
        <path d="M204 98h-16l-8-10" strokeWidth="1.4" strokeDasharray="3 3" />
        <text x="206" y="102" fontSize="11" fontWeight="700" fill="currentColor" stroke="none">
          내포
        </text>
      </svg>
    );
  }

  if (ill === 'mirror') {
    return (
      <svg
        viewBox="0 0 240 112"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full"
        aria-hidden="true"
      >
        <line x1="120" y1="14" x2="120" y2="96" strokeDasharray="4 4" opacity=".6" />
        <circle cx="72" cy="54" r="24" />
        <circle cx="72" cy="54" r="7" fill="currentColor" />
        <circle cx="168" cy="54" r="24" strokeDasharray="5 4" />
        <circle cx="168" cy="54" r="7" strokeWidth="1.6" />
        <text
          x="72"
          y="99"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          opacity=".65"
        >
          주체
        </text>
        <text
          x="168"
          y="99"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          opacity=".65"
        >
          투영
        </text>
      </svg>
    );
  }

  if (ill === 'gaze') {
    return (
      <svg
        viewBox="0 0 240 112"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path d="M36 56c24-28 58-28 84 0-26 28-60 28-84 0z" />
        <circle cx="78" cy="56" r="9" fill="currentColor" />
        <path d="M132 56h42" strokeDasharray="3 4" />
        <path d="M167 49l8 7-8 7" />
        <rect x="184" y="34" width="32" height="44" rx="6" />
        <text
          x="78"
          y="99"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          opacity=".65"
        >
          응시
        </text>
        <text
          x="200"
          y="99"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="currentColor"
          stroke="none"
          opacity=".65"
        >
          대상
        </text>
      </svg>
    );
  }

  // symbol
  return (
    <svg
      viewBox="0 0 240 112"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-full w-full"
      aria-hidden="true"
    >
      <path d="M58 84 A 62 56 0 0 1 182 84 Z" strokeDasharray="4 4" opacity=".65" />
      <circle cx="120" cy="40" r="16" />
      <circle cx="120" cy="40" r="5" fill="currentColor" />
      <line x1="42" y1="84" x2="198" y2="84" opacity=".4" />
      <text
        x="120"
        y="104"
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="currentColor"
        stroke="none"
        opacity=".65"
      >
        이면의 상징
      </text>
    </svg>
  );
};
