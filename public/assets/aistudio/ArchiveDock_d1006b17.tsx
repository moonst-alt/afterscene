import React from 'react';
import { Download, Trash2, X } from 'lucide-react';
import type { ArchivedCard } from '../types';

interface ArchiveDockProps {
  isOpen: boolean;
  onClose: () => void;
  items: ArchivedCard[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onExportTxt: () => void;
}

export const ArchiveDock: React.FC<ArchiveDockProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onClearAll,
  onExportTxt,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="보관함"
      className="fixed inset-0 z-40 mx-auto flex max-w-[420px] flex-col justify-end"
    >
      {/* Scrim backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className="absolute inset-0 bg-[#1C1C1A]/30 backdrop-blur-xs transition-opacity"
      />

      {/* Bottom Sheet Modal */}
      <div className="relative z-10 flex max-h-[82vh] flex-col rounded-t-[28px] border-t border-[#1C1C1A]/10 bg-[#FCFBF7] shadow-[0_-18px_50px_-14px_rgba(28,28,26,0.22)]">
        <div
          aria-hidden="true"
          className="mx-auto mt-3 mb-2 h-1 w-10 rounded-full bg-[#1C1C1A]/20"
        />

        <div className="flex items-center justify-between border-b border-[#1C1C1A]/[0.07] px-5 py-3.5">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[17px] font-bold tracking-[-0.025em] text-[#3E3E3C]">
              보관함
            </h2>
            <span className="text-[12px] font-medium tabular-nums text-[#7A776E]">
              {items.length}개
            </span>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="px-2 py-1 text-[12px] font-medium text-[#7A776E] transition-colors hover:text-[#3E3E3C]"
              >
                전체 비우기
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="보관함 닫기"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1C1A]/[0.06] text-[#1C1C1A] transition-colors hover:bg-[#1C1C1A]/12"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 no-scrollbar">
          {items.length === 0 ? (
            <div className="flex min-h-[160px] items-center justify-center text-center">
              <p className="text-[13px] leading-relaxed tracking-[-0.02em] text-[#7A776E]">
                보관된 개념 카드가 없습니다.
                <br />
                카드 뒷면에서 &lsquo;결과 저장&rsquo;을 눌러 저장하세요.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#1C1C1A]/[0.07] bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate text-[11.5px] font-medium text-[#7A776E]">
                        {item.movieTitle} · CONCEPT {item.index}
                      </p>
                      <h3 className="text-[15px] font-bold tracking-[-0.025em] text-[#3E3E3C]">
                        {item.conceptName}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`${item.conceptName} 삭제`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7A776E] transition-colors hover:bg-[#FAF5E4] hover:text-[#1C1C1A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6E6B62]">
                    {item.definitionHint}
                  </p>

                  <ul className="mt-2.5 space-y-1.5 border-t border-[#1C1C1A]/[0.06] pt-2.5 text-[12.5px] leading-relaxed text-[#3E3E3C]/90">
                    {item.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#1C1C1A]"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#1C1C1A]/[0.07] bg-[#FCFBF7] px-5 py-4">
          <button
            type="button"
            onClick={onExportTxt}
            disabled={items.length === 0}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#1C1C1A] px-5 py-3 text-[14px] font-bold tracking-[-0.02em] text-white whitespace-nowrap transition-colors hover:bg-[#32322E] disabled:cursor-not-allowed disabled:bg-[#E5E3DA] disabled:text-[#9E9B92]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>.txt 파일로 내보내기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
