import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';

interface PreviewCardSpec {
  num: '01' | '02' | '03';
  title: string;
  bgClass: string;
  textClass: string;
  numClass: string;
  iconClass: string;
  backBullets: string[];
}

const PREVIEW_CARDS: PreviewCardSpec[] = [
  {
    num: '01',
    title: '낯설게하기',
    bgClass: 'bg-[#F9DA4A]',
    textClass: 'text-[#3E3E3C]',
    numClass: 'text-[#3E3E3C]/75',
    iconClass: 'text-[#1C1C1A]/80',
    backBullets: [
      '일상적 가사 노동과 식사 장면을 건조한 롱테이크로 고정함.',
      '익숙한 중산층 가족 서사의 자동화된 감정이입을 차단함.',
    ],
  },
  {
    num: '02',
    title: '아이러니',
    bgClass: 'bg-[#1C1C1A]',
    textClass: 'text-white',
    numClass: 'text-white/70',
    iconClass: 'text-white/80',
    backBullets: [
      '완벽해 보이는 가족의 외형과 내면의 균열이 정면 충돌함.',
      '축복을 뜻하는 제목 <호프>가 관계 붕괴의 배경으로 역전됨.',
    ],
  },
  {
    num: '03',
    title: '상징',
    bgClass: 'bg-[#FAF9F2] border border-[#1C1C1A]/[0.06]',
    textClass: 'text-[#3E3E3C]',
    numClass: 'text-[#3E3E3C]/65',
    iconClass: 'text-[#1C1C1A]/75',
    backBullets: [
      '인물 사이를 가로지르는 문틀과 거울이 심리적 단절을 표상함.',
      '빛의 변화가 관계의 해체와 주체적 각성을 시각화함.',
    ],
  },
];

export const CardGraphicSvg: React.FC<{
  num: '01' | '02' | '03';
  compact?: boolean;
}> = ({ num, compact = false }) => {
  const sizeClass = compact ? 'h-9 w-16' : 'h-12 w-20';
  if (num === '01') {
    return (
      <svg viewBox="0 0 100 60" className={sizeClass} aria-hidden="true">
        <circle cx="38" cy="30" r="19" fill="#FAF6DC" />
        <circle cx="62" cy="30" r="19" fill="#1C1C1A" fillOpacity="0.72" />
      </svg>
    );
  }
  if (num === '02') {
    return (
      <svg viewBox="0 0 100 64" className={sizeClass} aria-hidden="true">
        <rect
          x="23"
          y="12"
          width="28"
          height="28"
          rx="5"
          transform="rotate(-12 37 26)"
          fill="#F6E299"
        />
        <rect
          x="43"
          y="20"
          width="28"
          height="28"
          rx="5"
          transform="rotate(6 57 34)"
          fill="#F9DA4A"
          fillOpacity="0.78"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 64" className={sizeClass} aria-hidden="true">
      <path d="M 18 48 A 32 28 0 0 1 82 48 Z" fill="#D5D5D8" />
      <circle cx="50" cy="22" r="8.5" fill="#F9DA4A" />
    </svg>
  );
};

export const PreviewCards: React.FC = () => {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const toggle = (num: string) => {
    setFlipped((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <section aria-label="결과 미리보기" className="space-y-1.5">
      <div className="flex items-center justify-between">
        <h2 className="text-[12px] font-bold tracking-[-0.02em] text-[#3E3E3C]">
          결과 미리보기 · 개념 카드 3장
        </h2>
        <span className="text-[11px] tracking-[-0.02em] text-[#7A776E]">
          예시 · &lt;호프&gt;
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {PREVIEW_CARDS.map((card) => {
          const isFlipped = Boolean(flipped[card.num]);

          return (
            <div key={card.num} className="perspective-1200 h-32">
              <button
                type="button"
                onClick={() => toggle(card.num)}
                aria-pressed={isFlipped}
                aria-label={`${card.num} ${card.title} 예시 카드 뒤집기`}
                className={`card-flip-transition preserve-3d relative h-full w-full cursor-pointer rounded-[16px] text-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front */}
                <div
                  className={`backface-hidden absolute inset-0 flex flex-col justify-between rounded-[16px] p-2.5 ${card.bgClass}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10.5px] font-semibold tabular-nums ${card.numClass}`}
                    >
                      {card.num}
                    </span>
                    <RotateCw className={`h-3 w-3 ${card.iconClass}`} aria-hidden="true" />
                  </div>

                  <div className="flex items-center justify-center">
                    <CardGraphicSvg num={card.num} compact />
                  </div>

                  <span
                    className={`whitespace-nowrap text-[12.5px] font-bold tracking-[-0.03em] leading-tight ${card.textClass}`}
                  >
                    {card.title}
                  </span>
                </div>

                {/* Back - Example Deep Analysis */}
                <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[16px] border border-[#1C1C1A]/10 bg-[#FCFBF7] p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="whitespace-nowrap text-[10px] font-bold tracking-[-0.02em] text-[#3E3E3C]">
                      {card.title}
                    </span>
                    <RotateCw className="h-2.5 w-2.5 text-[#7A776E]" aria-hidden="true" />
                  </div>

                  <ul className="space-y-1 text-[9.5px] leading-[1.3] tracking-[-0.02em] text-[#3E3E3C]/85">
                    {card.backBullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-1">
                        <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#1C1C1A]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <span className="text-[9px] font-medium text-[#7A776E]">
                    예시 · &lt;호프&gt;
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] tracking-[-0.02em] text-[#7A776E]">
        카드를 탭하면 뒤집혀 심층 해설이 보여요
      </p>
    </section>
  );
};
