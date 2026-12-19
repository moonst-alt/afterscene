import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Eye,
  EyeOff,
  FileText,
  MoreHorizontal,
} from 'lucide-react';
import type { ConceptCardData } from '../types';
import { ArchiveBoxButton, CardIllustration, DisclaimerNote } from './IconsAndIllustrations';

interface ConceptDetailViewProps {
  movieTitle: string;
  cards: ConceptCardData[];
  currentIndex: number;
  isSaved: (card: ConceptCardData) => boolean;
  savedCount: number;
  onBackToList: () => void;
  onOpenArchive: () => void;
  onToggleSave: (card: ConceptCardData) => void;
  onNextCard: () => void;
  onShowToast: (text: string, icon?: 'check' | 'doc') => void;
}

export const ConceptDetailView: React.FC<ConceptDetailViewProps> = ({
  movieTitle,
  cards,
  currentIndex,
  isSaved,
  savedCount,
  onBackToList,
  onOpenArchive,
  onToggleSave,
  onNextCard,
  onShowToast,
}) => {
  const [veiled, setVeiled] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevIdxRef = useRef(currentIndex);

  const card = cards[currentIndex] ?? cards[0];

  useEffect(() => {
    if (prevIdxRef.current !== currentIndex) {
      prevIdxRef.current = currentIndex;
      setVeiled(false);
      setSwapping(true);
      scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      const timer = window.setTimeout(() => setSwapping(false), 450);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [currentIndex]);

  if (!card) return null;

  const saved = isSaved(card);
  const themeIndex = currentIndex % 3;

  const cardThemeClass =
    themeIndex === 0
      ? 'bg-[#F7D84A] text-[#1F1E1C]'
      : themeIndex === 1
        ? 'bg-[#1F1E1C] text-[#F6F2E6]'
        : 'bg-[#FBF8F0] text-[#1F1E1C] shadow-[inset_0_0_0_1px_#ECE5D2]';

  const sectionBorderClass =
    themeIndex === 1 ? 'border-[#F6F2E6]/[0.16]' : 'border-[#1F1E1C]/[0.14]';

  const actButtonBase =
    themeIndex === 1
      ? 'bg-[#F6F2E6]/10 text-[#F6F2E6]'
      : themeIndex === 2
        ? 'bg-[#F1ECDD] text-[#1F1E1C]'
        : 'bg-white/50 text-[#1F1E1C]';

  const actButtonOn =
    themeIndex === 1
      ? 'bg-[#F7D84A] text-[#1F1E1C]'
      : 'bg-[#1F1E1C] text-[#F7D84A]';

  return (
    <div ref={scrollRef} className="relative z-10 flex flex-1 flex-col overflow-y-auto no-scrollbar">
      {/* Detail Topbar */}
      <header className="relative z-10 flex h-[66px] shrink-0 items-center gap-3 px-[18px] pt-2">
        <button
          type="button"
          onClick={onBackToList}
          aria-label="목록으로"
          className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full bg-[#1F1E1C] text-white transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
        >
          <ArrowLeft className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
        </button>
        <h2 className="flex-1 text-[31px] font-extrabold tracking-[-0.04em] text-[#1F1E1C]">
          심층 해설
        </h2>
        <ArchiveBoxButton count={savedCount} onClick={onOpenArchive} compact />
      </header>

      {/* Progress Segments */}
      <div className="relative z-10 flex items-center gap-[6px] px-[22px] pt-3">
        {cards.map((c, idx) => (
          <span
            key={c.index}
            className={`h-1 flex-1 rounded-[4px] transition-colors duration-300 ${
              idx === currentIndex ? 'bg-[#1F1E1C]' : 'bg-[#1F1E1C]/[0.14]'
            }`}
          />
        ))}
        <em className="ml-[6px] not-italic text-[12px] font-bold tabular-nums text-[#55524A]">
          0{currentIndex + 1} / 0{cards.length}
        </em>
      </div>

      {/* Main Concept Detail Card */}
      <article
        className={`relative z-10 mx-4 mt-[14px] rounded-[32px] px-[22px] pt-5 pb-[22px] ${cardThemeClass} ${
          swapping ? 'dcard-swap' : ''
        }`}
      >
        <div className="flex items-center gap-2 text-[11.5px] font-semibold opacity-65">
          <span className="min-w-0 flex-1 truncate">{card.src}</span>
          <MoreHorizontal className="h-5 w-5 shrink-0" aria-hidden="true" />
        </div>

        <h3 className="mt-3 text-[33px] font-extrabold leading-[1.15] tracking-[-0.045em]">
          {card.title}
        </h3>

        {card.en && (
          <p className="mt-[6px] text-[13px] font-semibold tracking-normal opacity-55">
            {card.en}
          </p>
        )}

        <p className="mt-3 text-[14px] leading-[1.6] opacity-72">{card.def}</p>

        {/* Concept Diagram */}
        <div className={`mt-[14px] -mx-[6px] mb-1 h-[112px] ${themeIndex === 1 ? 'text-[#F7D84A]' : ''}`}>
          <CardIllustration ill={card.ill} title={card.title} />
        </div>

        {/* Section 1: 개념 다시 보기 */}
        <div className={`mt-[14px] border-t pt-[14px] ${sectionBorderClass}`}>
          <h4 className="flex items-center gap-[6px] text-[12px] font-extrabold tracking-[0.02em] opacity-85">
            <span
              aria-hidden="true"
              className={`h-[6px] w-[6px] rounded-full ${
                themeIndex === 1 ? 'bg-[#F7D84A]' : 'bg-current'
              }`}
            />
            <span>개념 다시 보기</span>
          </h4>
          <p
            className={`mt-[7px] text-[14.5px] leading-[1.72] transition-[filter,opacity] duration-300 ${
              veiled ? 'select-none opacity-60 blur-[6px]' : ''
            }`}
          >
            {card.concept}
          </p>
        </div>

        {/* Section 2: 작품에 비춰 보면 */}
        <div className={`mt-[14px] border-t pt-[14px] ${sectionBorderClass}`}>
          <h4 className="flex items-center gap-[6px] text-[12px] font-extrabold tracking-[0.02em] opacity-85">
            <span
              aria-hidden="true"
              className={`h-[6px] w-[6px] rounded-full ${
                themeIndex === 1 ? 'bg-[#F7D84A]' : 'bg-current'
              }`}
            />
            <span>〈{movieTitle}〉에 비춰 보면</span>
          </h4>
          <p
            className={`mt-[7px] text-[14.5px] leading-[1.72] transition-[filter,opacity] duration-300 ${
              veiled ? 'select-none opacity-60 blur-[6px]' : ''
            }`}
          >
            {card.film}
          </p>
        </div>

        {/* 3 Circular Action Buttons */}
        <div className="mt-5 flex justify-center gap-[22px]">
          <button
            type="button"
            onClick={() => onShowToast(`출처 · ${card.src}`, 'doc')}
            aria-label="출처 보기"
            className={`grid h-[54px] w-[54px] place-items-center rounded-full transition-transform active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${actButtonBase}`}
          >
            <FileText className="h-[22px] w-[22px] stroke-[1.8]" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !veiled;
              setVeiled(next);
              onShowToast(
                next
                  ? '해설을 가렸어요 · 다시 스스로 떠올려 보세요'
                  : '해설을 다시 보여 줘요'
              );
            }}
            aria-pressed={veiled}
            aria-label={veiled ? '해설 다시 보기' : '해설 가리기'}
            className={`grid h-[54px] w-[54px] place-items-center rounded-full transition-all active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
              veiled ? actButtonOn : actButtonBase
            }`}
          >
            {veiled ? (
              <EyeOff className="h-[22px] w-[22px] stroke-[1.8]" aria-hidden="true" />
            ) : (
              <Eye className="h-[22px] w-[22px] stroke-[1.8]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onToggleSave(card)}
            aria-pressed={saved}
            aria-label={saved ? '저장함에서 빼기' : '저장함에 담기'}
            className={`grid h-[54px] w-[54px] place-items-center rounded-full transition-all active:scale-92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${
              saved ? actButtonOn : actButtonBase
            }`}
          >
            <Bookmark
              className="h-[22px] w-[22px] stroke-[1.8]"
              fill={saved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>
      </article>

      <DisclaimerNote />

      {/* Sticky Bottom Action Bar */}
      <div className="sticky bottom-0 z-20 mt-[6px] flex gap-[10px] bg-gradient-to-b from-[#F8F2E3]/0 via-[#F8F2E3] to-[#F8F2E3] px-4 pt-[26px] pb-[22px]">
        <button
          type="button"
          onClick={() => onToggleSave(card)}
          className={`flex h-[58px] flex-[1.25] items-center justify-center gap-2 rounded-[30px] text-[15.5px] font-bold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C] ${
            saved ? 'bg-[#F7D84A] text-[#1F1E1C]' : 'bg-[#1F1E1C] text-white'
          }`}
        >
          {saved ? (
            <>
              <Check className="h-[18px] w-[18px] stroke-[2.6]" aria-hidden="true" />
              <span>저장됨</span>
            </>
          ) : (
            <>
              <Bookmark className="h-[18px] w-[18px] stroke-[2]" aria-hidden="true" />
              <span>저장함에 담기</span>
            </>
          )}
        </button>

        {cards.length > 1 ? (
          <button
            type="button"
            onClick={onNextCard}
            className="flex h-[58px] flex-1 items-center justify-center gap-2 rounded-[30px] bg-white text-[15.5px] font-bold text-[#1F1E1C] shadow-[inset_0_0_0_1px_#ECE5D2] transition-colors hover:bg-[#FBF8F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
          >
            <span>다음 카드</span>
            <ArrowRight className="h-[18px] w-[18px] stroke-[2.2]" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToList}
            className="flex h-[58px] flex-1 items-center justify-center gap-2 rounded-[30px] bg-white text-[15.5px] font-bold text-[#1F1E1C] shadow-[inset_0_0_0_1px_#ECE5D2] transition-colors hover:bg-[#FBF8F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
          >
            <span>목록으로</span>
          </button>
        )}
      </div>
    </div>
  );
};
