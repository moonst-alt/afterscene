import React, { useState } from 'react';
import { ArrowRight, Check, FileText, Film, Lock, RotateCcw } from 'lucide-react';
import type { ConceptCardData } from '../types';
import { AfterSceneLogo, ArchiveBoxButton, DisclaimerNote } from './IconsAndIllustrations';

interface ResultListViewProps {
  movieTitle: string;
  fileCount: number;
  cards: ConceptCardData[];
  unlocked: boolean;
  remainingSeconds: number;
  totalDuration: number;
  justUnlocked: boolean;
  savedCount: number;
  onGoHome: () => void;
  onOpenArchive: () => void;
  onOpenDetail: (idx: number) => void;
  onShowToast: (text: string, icon?: 'lock' | 'check') => void;
}

const RING_CIRCUMFERENCE = 113.1;

export const ResultListView: React.FC<ResultListViewProps> = ({
  movieTitle,
  fileCount,
  cards,
  unlocked,
  remainingSeconds,
  totalDuration,
  justUnlocked,
  savedCount,
  onGoHome,
  onOpenArchive,
  onOpenDetail,
  onShowToast,
}) => {
  const [shakingIdx, setShakingIdx] = useState<number | null>(null);

  const ceilSec = Math.max(0, Math.ceil(remainingSeconds));
  const strokeOffset = unlocked
    ? 0
    : RING_CIRCUMFERENCE * (1 - Math.max(0, remainingSeconds) / totalDuration);

  const handleCardClick = (idx: number) => {
    if (!unlocked) {
      setShakingIdx(null);
      window.requestAnimationFrame(() => setShakingIdx(idx));
      window.setTimeout(() => setShakingIdx(null), 450);
      onShowToast(`아직 생각할 시간이에요 · ${ceilSec}초 뒤에 열려요`, 'lock');
      return;
    }
    onOpenDetail(idx);
  };

  const handleTimerClick = () => {
    if (unlocked) {
      onOpenDetail(0);
    } else {
      onShowToast('먼저 힌트만 보고 떠올려 보세요', 'lock');
    }
  };

  return (
    <div className="relative z-10 flex flex-1 flex-col overflow-y-auto no-scrollbar">
      <header className="flex h-[66px] shrink-0 items-center justify-between px-[18px] pt-[6px]">
        <AfterSceneLogo onClick={onGoHome} />
        <ArchiveBoxButton count={savedCount} onClick={onOpenArchive} />
      </header>

      <div className="relative z-10 px-[22px] pt-[6px]">
        <p className="text-[12.5px] font-bold text-[#55524A]">
          분석 결과 · 〈{movieTitle}〉
        </p>
        <h1 className="mt-1 text-[33px] font-extrabold leading-[1.15] tracking-[-0.04em] text-[#1F1E1C]">
          개념 카드 {cards.length}장
        </h1>
        <p className="mt-[6px] text-[16px] font-medium text-[#55524A]">
          먼저 힌트만 보고 떠올려 보세요
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-[6px]">
          <span className="inline-flex items-center gap-[5px] rounded-full border border-[#1F1E1C]/[0.08] bg-white/65 py-[6px] pr-[10px] pl-[8px] text-[12px] font-semibold text-[#55524A]">
            <Film className="h-[14px] w-[14px]" aria-hidden="true" />
            <span className="max-w-[140px] truncate">{movieTitle}</span>
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-full border border-[#1F1E1C]/[0.08] bg-white/65 py-[6px] pr-[10px] pl-[8px] text-[12px] font-semibold text-[#55524A]">
            <FileText className="h-[14px] w-[14px]" aria-hidden="true" />
            <span>수업자료 {fileCount}개</span>
          </span>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1 rounded-full border border-[#1F1E1C]/[0.12] bg-[#FBF8F0]/90 px-[10px] py-[6px] text-[12px] font-semibold text-[#1F1E1C] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
          >
            <RotateCcw className="h-[12px] w-[12px]" aria-hidden="true" />
            <span>다시 입력</span>
          </button>
        </div>
      </div>

      {/* Stacked Concept Cards */}
      <div className="relative z-10 px-4 pt-5">
        {cards.map((card, i) => {
          const isFirst = i === 0;
          const isLast = i === cards.length - 1;
          const themeClass =
            i === 0
              ? 'bg-[#F7D84A] text-[#1F1E1C]'
              : i === 1
                ? 'bg-[#1F1E1C] text-[#F6F2E6]'
                : 'bg-[#FBF8F0] text-[#1F1E1C] shadow-[0_-10px_22px_-12px_rgba(60,45,0,0.35),inset_0_0_0_1px_#ECE5D2]';

          const srcBorderClass =
            i === 1 ? 'border-[#F6F2E6]/30' : 'border-[#1F1E1C]/[0.28]';

          const cdefClass =
            i === 1 ? 'text-[#F6F2E6]/[0.72]' : 'text-[#1F1E1C]/[0.74]';

          const btnThemeClass =
            i === 1 ? 'bg-[#F7D84A] text-[#1F1E1C]' : 'bg-[#1F1E1C] text-white';

          return (
            <button
              key={`${card.index}-${card.title}`}
              type="button"
              onClick={() => handleCardClick(i)}
              style={{
                zIndex: i + 1,
                marginTop: isFirst ? 0 : -36,
              }}
              className={`relative block w-full rounded-[30px] px-5 pt-[18px] text-left transition-transform duration-200 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C] ${
                isLast ? 'pb-6' : 'pb-[56px]'
              } ${
                !isFirst && i !== 2
                  ? 'shadow-[0_-10px_22px_-12px_rgba(60,45,0,0.35)]'
                  : ''
              } ${themeClass} ${shakingIdx === i ? 'card-shake' : ''}`}
            >
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-[13px] font-bold tabular-nums opacity-55">
                  {card.index}
                </span>
                <span
                  className={`max-w-[196px] truncate rounded-full border px-[9px] py-[4px] text-[11px] font-semibold ${srcBorderClass}`}
                >
                  {card.src}
                </span>
                <span
                  className={`ml-auto grid h-[38px] w-[38px] shrink-0 place-items-center rounded-full ${btnThemeClass} ${
                    unlocked && justUnlocked ? 'cbtn-pop' : ''
                  }`}
                  style={
                    unlocked && justUnlocked
                      ? { animationDelay: `${i * 90}ms` }
                      : undefined
                  }
                >
                  {unlocked ? (
                    <ArrowRight className="h-[18px] w-[18px] stroke-[2.2]" aria-hidden="true" />
                  ) : (
                    <Lock className="h-[16px] w-[16px] stroke-[2.2]" aria-hidden="true" />
                  )}
                </span>
              </div>

              <div className="mt-3 text-[25px] font-extrabold leading-[1.2] tracking-[-0.04em]">
                {card.title}
              </div>
              <p className={`mt-[7px] text-[13.5px] leading-[1.58] ${cdefClass}`}>
                {card.def}
              </p>
            </button>
          );
        })}
      </div>

      <DisclaimerNote />

      {/* Sticky 30s Countdown Timer Bar */}
      <div className="sticky bottom-4 z-20 mx-4 mt-5 mb-4">
        <button
          type="button"
          onClick={handleTimerClick}
          className={`flex w-full items-center gap-3 rounded-[28px] py-[11px] pr-[11px] pl-3 text-left shadow-[0_16px_30px_-14px_rgba(0,0,0,0.5)] transition-colors duration-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C] ${
            unlocked ? 'bg-[#F7D84A] text-[#1F1E1C]' : 'bg-[#1F1E1C] text-white'
          }`}
        >
          <span className="relative h-[44px] w-[44px] shrink-0">
            <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90" aria-hidden="true">
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="4"
              />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke={unlocked ? '#1F1E1C' : '#F7D84A'}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <b className="absolute inset-0 grid place-items-center text-[15px] font-extrabold tabular-nums">
              {unlocked ? <Check className="h-5 w-5 stroke-[2.6]" aria-hidden="true" /> : ceilSec}
            </b>
          </span>

          <span className="min-w-0 flex-1">
            <small
              className={`block text-[11.5px] font-semibold ${
                unlocked ? 'text-[#1F1E1C]/60' : 'text-[#BDB7A6]'
              }`}
            >
              {unlocked ? '심층 해설이 열렸어요' : '생각할 시간'}
            </small>
            <strong className="mt-[1px] block truncate text-[14.5px] font-bold">
              {unlocked ? '카드를 눌러 확인해 보세요' : `${ceilSec}초 뒤 심층 해설이 열려요`}
            </strong>
          </span>

          <span
            className={`grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full ${
              unlocked ? 'bg-[#1F1E1C] text-white' : 'bg-[#F7D84A] text-[#1F1E1C]'
            }`}
          >
            {unlocked ? (
              <ArrowRight className="h-[18px] w-[18px] stroke-[2.2]" aria-hidden="true" />
            ) : (
              <Lock className="h-[17px] w-[17px] stroke-[2.2]" aria-hidden="true" />
            )}
          </span>
        </button>
      </div>
    </div>
  );
};
