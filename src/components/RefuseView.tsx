import React from 'react';
import { ArrowRight, FileText, Film, Info } from 'lucide-react';
import type { RefuseReason } from '../types';
import { AfterSceneLogo, ArchiveBoxButton } from './IconsAndIllustrations';

interface RefuseViewProps {
  movieTitle: string;
  fileCount: number;
  reason: RefuseReason;
  savedCount: number;
  onGoHome: () => void;
  onOpenArchive: () => void;
}

export const RefuseView: React.FC<RefuseViewProps> = ({
  movieTitle,
  fileCount,
  reason,
  savedCount,
  onGoHome,
  onOpenArchive,
}) => {
  const renderCopy = () => {
    if (reason === 'file_error') {
      return {
        msg: (
          <>
            수업자료를 읽을 수 없습니다.
            <br />
            파일 형식이 올바른지 다시 확인해 주세요.
          </>
        ),
        help: '손상되지 않은 PDF, TXT 또는 MD 파일로 다시 올려 주세요.',
      };
    }
    if (reason === 'rate_limit') {
      return {
        msg: (
          <>
            현재 AI 사용 한도를 초과했습니다.
            <br />
            잠시 후 다시 시도하거나 요금제 설정을 확인해 주세요.
          </>
        ),
        help: 'Settings > Secrets에서 유료 등급 API 키를 선택하거나 수업자료 파일 개수를 줄여 보세요.',
      };
    }
    if (reason === 'error') {
      return {
        msg: (
          <>
            분석 요청을 처리하지 못했습니다.
            <br />
            잠시 후 다시 시도해 주세요.
          </>
        ),
        help: '네트워크 상태를 확인한 뒤 다시 시도해 보세요.',
      };
    }
    return {
      msg: (
        <>
          죄송합니다.
          <br />
          업로드된 수업자료에서 이 영화와 연결할 수 있는 개념을 찾지 못했습니다.
        </>
      ),
      help: (
        <>
          영화 제목을 정확히 입력했는지 확인하거나,
          <br />
          다른 수업자료를 추가해 보세요.
        </>
      ),
    };
  };

  const { msg, help } = renderCopy();

  return (
    <div className="relative z-10 flex flex-1 flex-col overflow-y-auto no-scrollbar">
      <header className="flex h-[66px] shrink-0 items-center justify-between px-[18px] pt-[6px]">
        <AfterSceneLogo onClick={onGoHome} />
        <ArchiveBoxButton count={savedCount} onClick={onOpenArchive} />
      </header>

      <div className="relative z-10 px-6 pt-[30px] pb-6 text-center">
        {/* 3 Dashed Empty Concept Cards */}
        <div className="relative mx-auto mb-[22px] h-[130px] w-[170px]" aria-hidden="true">
          <div className="absolute top-[14px] left-[47px] h-[100px] w-[76px] -translate-x-[36px] -rotate-12 rounded-[18px] border-2 border-dashed border-[#1F1E1C]/[0.28] bg-[#FBF8F0]/50" />
          <div className="absolute top-[14px] left-[47px] z-[2] grid h-[100px] w-[76px] place-items-center rounded-[18px] border-2 border-dashed border-[#1F1E1C]/[0.28] bg-[#FBF8F0] text-[34px] font-extrabold text-[#1F1E1C]/35">
            ?
          </div>
          <div className="absolute top-[14px] left-[47px] h-[100px] w-[76px] translate-x-[36px] rotate-12 rounded-[18px] border-2 border-dashed border-[#1F1E1C]/[0.28] bg-[#FBF8F0]/50" />
        </div>

        <div className="flex flex-wrap justify-center gap-[6px]">
          <span className="inline-flex items-center gap-[5px] rounded-full border border-[#1F1E1C]/[0.08] bg-white/65 py-[6px] pr-[10px] pl-[8px] text-[12px] font-semibold text-[#55524A]">
            <Film className="h-[14px] w-[14px]" aria-hidden="true" />
            <span className="max-w-[160px] truncate">{movieTitle}</span>
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-full border border-[#1F1E1C]/[0.08] bg-white/65 py-[6px] pr-[10px] pl-[8px] text-[12px] font-semibold text-[#55524A]">
            <FileText className="h-[14px] w-[14px]" aria-hidden="true" />
            <span>수업자료 {fileCount}개</span>
          </span>
        </div>

        <p className="mt-[18px] text-[19px] font-bold leading-[1.5] tracking-[-0.03em] text-[#1F1E1C]">
          {msg}
        </p>

        <p className="mt-[10px] text-[13.5px] leading-[1.6] text-[#55524A]">{help}</p>

        <div className="mt-[22px] flex gap-[10px] rounded-[22px] border border-[#1F1E1C]/[0.06] bg-[#FBF8F0]/85 px-4 py-[14px] text-left text-[12.5px] leading-[1.55] text-[#55524A]">
          <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1F1E1C]" aria-hidden="true" />
          <span>
            <b className="text-[#1F1E1C]">근거가 약한 개념은 억지로 보여 주지 않아요.</b>
            <br />
            연관성이 60% 미만이면 카드를 만들지 않아요.
          </span>
        </div>

        <button
          type="button"
          onClick={onGoHome}
          className="mt-[22px] flex h-[58px] w-full items-center justify-between rounded-[30px] bg-[#1F1E1C] pr-2 pl-6 text-[15.5px] font-bold text-white transition-colors hover:bg-[#32322E] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
        >
          <span>다시 입력하기</span>
          <span className="grid h-[44px] w-[44px] place-items-center rounded-full bg-[#F7D84A] text-[#1F1E1C]">
            <ArrowRight className="h-[18px] w-[18px] stroke-[2.2]" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
};
