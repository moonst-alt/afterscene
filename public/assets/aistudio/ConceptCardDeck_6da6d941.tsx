import React, { useEffect, useRef, useState } from 'react';
import { Check, RotateCw } from 'lucide-react';
import type { ConceptCardData } from '../types';
import { CardGraphicSvg } from './PreviewCards';

interface ConceptCardDeckProps {
  cards: ConceptCardData[];
  isCardSaved: (card: ConceptCardData) => boolean;
  onSaveCard: (card: ConceptCardData) => void;
}

const CARD_PALETTES: Record<
  ConceptCardData['index'],
  { bg: string; title: string; num: string; hint: string; icon: string }
> = {
  '01': {
    bg: 'bg-[#F9DA4A]',
    title: 'text-[#3E3E3C]',
    num: 'text-[#3E3E3C]/75',
    hint: 'text-[#3E3E3C]/80',
    icon: 'text-[#1C1C1A]/75',
  },
  '02': {
    bg: 'bg-[#1C1C1A]',
    title: 'text-white',
    num: 'text-white/70',
    hint: 'text-white/75',
    icon: 'text-white/75',
  },
  '03': {
    bg: 'bg-[#FAF9F2] border border-[#1C1C1A]/[0.08]',
    title: 'text-[#3E3E3C]',
    num: 'text-[#3E3E3C]/65',
    hint: 'text-[#3E3E3C]/75',
    icon: 'text-[#1C1C1A]/70',
  },
};

export const ConceptCardDeck: React.FC<ConceptCardDeckProps> = ({
  cards,
  isCardSaved,
  onSaveCard,
}) => {
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFlippedMap({});
    setActiveIndex(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0 });
    }
  }, [cards]);

  const toggleFlip = (index: string) => {
    setFlippedMap((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleScroll = () => {
    const container = carouselRef.current;
    if (!container) return;
    const width = container.clientWidth;
    if (width <= 0) return;
    const nextIdx = Math.round(container.scrollLeft / width);
    if (nextIdx !== activeIndex && nextIdx >= 0 && nextIdx < cards.length) {
      setActiveIndex(nextIdx);
    }
  };

  const scrollToIndex = (idx: number) => {
    const container = carouselRef.current;
    if (!container) return;
    container.scrollTo({
      left: idx * container.clientWidth,
      behavior: 'smooth',
    });
    setActiveIndex(idx);
  };

  return (
    <section aria-label="비평 개념 카드" className="flex flex-1 flex-col justify-between gap-3">
      {/* Carousel Pagination Tabs */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="개념 카드 선택">
          {cards.map((card, idx) => (
            <button
              key={card.index}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              onClick={() => scrollToIndex(idx)}
              className={`h-7 rounded-full px-3 text-[12px] font-semibold tracking-[-0.02em] transition-colors ${
                activeIndex === idx
                  ? 'bg-[#1C1C1A] text-white'
                  : 'bg-[#1C1C1A]/[0.07] text-[#3E3E3C]/60 hover:text-[#3E3E3C]'
              }`}
            >
              {card.index}
            </button>
          ))}
        </div>
        <span className="text-[11.5px] tracking-[-0.02em] text-[#7A776E]">
          좌우 스와이프 · 탭하여 뒤집기
        </span>
      </div>

      {/* Horizontal Swipe Carousel */}
      <div
        ref={carouselRef}
        onScroll={handleScroll}
        className="flex flex-1 snap-x snap-mandatory gap-4 overflow-x-auto no-scrollbar pb-1"
      >
        {cards.map((card) => {
          const isFlipped = Boolean(flippedMap[card.index]);
          const saved = isCardSaved(card);
          const palette = CARD_PALETTES[card.index] ?? CARD_PALETTES['01'];

          return (
            <div
              key={card.index}
              className="perspective-1200 w-full shrink-0 snap-center"
            >
              <div
                onClick={() => toggleFlip(card.index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleFlip(card.index);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isFlipped}
                aria-label={`${card.index} ${card.conceptName} 카드 뒤집기`}
                className={`card-flip-transition preserve-3d relative min-h-[460px] w-full cursor-pointer rounded-[24px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Card Front - Matches the 01/02/03 Triad Palette & Graphics */}
                <div
                  className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-[24px] p-6 ${palette.bg}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[13px] font-bold tabular-nums ${palette.num}`}>
                      {card.index}
                    </span>
                    <RotateCw className={`h-4 w-4 ${palette.icon}`} aria-hidden="true" />
                  </div>

                  <div className="my-auto flex items-center justify-center py-4 scale-150">
                    <CardGraphicSvg num={card.index} />
                  </div>

                  <div className="space-y-2">
                    <h3
                      className={`text-[22px] font-bold leading-snug tracking-[-0.03em] text-balance ${palette.title}`}
                    >
                      {card.conceptName}
                    </h3>
                    <p
                      className={`text-[13.5px] leading-[1.55] tracking-[-0.02em] ${palette.hint}`}
                    >
                      {card.definitionHint}
                    </p>
                  </div>
                </div>

                {/* Card Back - Deep Analysis Bullets & Save Button */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[24px] border border-[#1C1C1A]/10 bg-[#FCFBF7] p-6">
                  <div className="space-y-4 overflow-y-auto no-scrollbar pr-0.5">
                    <div className="flex items-start justify-between gap-2 border-b border-[#1C1C1A]/[0.08] pb-3.5">
                      <div className="space-y-0.5">
                        <span className="text-[11px] font-bold tabular-nums text-[#7A776E]">
                          CONCEPT {card.index}
                        </span>
                        <h3 className="text-[18px] font-bold leading-snug tracking-[-0.03em] text-[#3E3E3C]">
                          {card.conceptName}
                        </h3>
                      </div>
                      <RotateCw className="mt-1 h-4 w-4 shrink-0 text-[#7A776E]" aria-hidden="true" />
                    </div>

                    <ul className="space-y-3 text-[14px] leading-[1.65] tracking-[-0.02em] text-[#3E3E3C]">
                      {card.bullets.map((bullet, bulletIdx) => (
                        <li key={bulletIdx} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[#1C1C1A]"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSaveCard(card);
                      }}
                      disabled={saved}
                      className={`inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-bold tracking-[-0.02em] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                        saved
                          ? 'bg-[#EAE6D7] text-[#6E6B62] cursor-default'
                          : 'bg-[#1C1C1A] text-white hover:bg-[#32322E]'
                      }`}
                    >
                      {saved ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>저장됨</span>
                        </>
                      ) : (
                        <span>결과 저장</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
