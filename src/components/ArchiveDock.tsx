import React from 'react';
import { ArrowRight, Download, Trash2, X } from 'lucide-react';
import type { ArchivedCard } from '../types';

interface ArchiveDockProps {
  isOpen: boolean;
  onClose: () => void;
  items: ArchivedCard[];
  onSelectItem: (item: ArchivedCard) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onExportTxt: () => void;
}

function getDotStyle(index: ArchivedCard['index']): React.CSSProperties {
  if (index === '02') {
    return { backgroundColor: '#1F1E1C', color: '#F7D84A' };
  }
  if (index === '03') {
    return {
      backgroundColor: '#FBF8F0',
      color: '#1F1E1C',
      boxShadow: 'inset 0 0 0 1px #ECE5D2',
    };
  }
  return { backgroundColor: '#F7D84A', color: '#1F1E1C' };
}

export const ArchiveDock: React.FC<ArchiveDockProps> = ({
  isOpen,
  onClose,
  items,
  onSelectItem,
  onRemoveItem,
  onClearAll,
  onExportTxt,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label="저장함"
      className={`fixed inset-0 z-50 mx-auto max-w-[420px] ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Scrim */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-[#14120A]/[0.38] transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Bottom Sheet */}
      <div
        className={`absolute right-0 bottom-0 left-0 flex max-h-[75vh] flex-col rounded-t-[30px] bg-[#FBF8F0] px-[18px] pt-3 pb-6 shadow-[0_-18px_50px_-14px_rgba(28,28,26,0.22)] transition-transform duration-400 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-[14px] h-[5px] w-10 rounded-[3px] bg-[#DDD6C4]"
        />

        <div className="flex items-start justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[22px] font-extrabold tracking-[-0.03em] text-[#1F1E1C]">
              저장함
            </h3>
            <p className="mt-[3px] text-[12.5px] text-[#8A857A]">
              저장한 개념 카드 {items.length}장
            </p>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="min-h-[36px] rounded-full px-2.5 text-[12px] font-semibold text-[#8A857A] transition-colors hover:bg-[#ECE5D2]/50 hover:text-[#1F1E1C]"
              >
                전체 비우기
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="저장함 닫기"
              className="grid h-9 w-9 place-items-center rounded-full bg-[#1F1E1C]/[0.06] text-[#1F1E1C] transition-colors hover:bg-[#1F1E1C]/12"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar py-1">
          {items.length === 0 ? (
            <div className="py-10 text-center text-[14px] leading-relaxed text-[#8A857A]">
              아직 저장한 카드가 없어요.
              <br />
              심층 해설에서 저장해 보세요.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-[20px] bg-white p-3 shadow-[inset_0_0_0_1px_#ECE5D2]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
                  >
                    <span
                      style={getDotStyle(item.index)}
                      className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-[14px] text-[13px] font-extrabold tabular-nums"
                    >
                      {item.index}
                    </span>

                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-[15px] font-bold text-[#1F1E1C]">
                        {item.title}
                      </b>
                      <small className="mt-[2px] block truncate text-[11.5px] text-[#8A857A]">
                        〈{item.movieTitle}〉 · {item.src}
                      </small>
                    </span>

                    <ArrowRight className="h-[18px] w-[18px] shrink-0 text-[#8A857A]" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`${item.title} 삭제`}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[#8A857A] transition-colors hover:bg-[#FAF3DD] hover:text-[#1F1E1C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            type="button"
            onClick={onExportTxt}
            disabled={items.length === 0}
            className="inline-flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#1F1E1C] px-5 text-[14px] font-bold tracking-[-0.02em] text-white transition-colors hover:bg-[#32322E] disabled:cursor-not-allowed disabled:bg-[#E5E3DA] disabled:text-[#9E9B92]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>.txt 파일로 내보내기</span>
          </button>
        </div>
      </div>
    </div>
  );
};
