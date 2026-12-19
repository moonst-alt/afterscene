import React from 'react';
import { Check, FileText, Film } from 'lucide-react';
import { AfterSceneLogo, ArchiveBoxButton } from './IconsAndIllustrations';

interface LoadingViewProps {
  movieTitle: string;
  fileCount: number;
  activeStep: number; // 0 = before step 1, 1 = step 1 active, 2 = step 2 active, 3 = step 3 active, 4 = all done
  savedCount: number;
  onGoHome: () => void;
  onOpenArchive: () => void;
}

export const LoadingView: React.FC<LoadingViewProps> = ({
  movieTitle,
  fileCount,
  activeStep,
  savedCount,
  onGoHome,
  onOpenArchive,
}) => {
  const steps = [
    `수업자료 ${fileCount}개 읽기`,
    '영화 설정과 개념의 핵심 뜻 잇기',
    '연관성 60% 미만 개념 걸러내기',
  ];

  return (
    <div className="relative z-10 flex flex-1 flex-col">
      <header className="flex h-[66px] items-center justify-between px-[18px] pt-[6px]">
        <AfterSceneLogo onClick={onGoHome} />
        <ArchiveBoxButton count={savedCount} onClick={onOpenArchive} />
      </header>

      <div className="flex flex-1 flex-col justify-center px-[26px] pb-[54px]">
        {/* Fanning 3-card loading graphic */}
        <div className="relative mx-auto mb-[26px] h-[120px] w-[140px]" aria-hidden="true">
          <div className="lc-a absolute top-[14px] left-[37px] h-[90px] w-[66px] rounded-[17px] shadow-[0_10px_20px_-12px_rgba(50,38,0,0.45)]" />
          <div className="lc-b absolute top-[14px] left-[37px] h-[90px] w-[66px] rounded-[17px] shadow-[0_10px_20px_-12px_rgba(50,38,0,0.45)]" />
          <div className="lc-c absolute top-[14px] left-[37px] h-[90px] w-[66px] rounded-[17px] shadow-[0_10px_20px_-12px_rgba(50,38,0,0.45)]" />
        </div>

        <h2 className="text-center text-[23px] font-extrabold leading-[1.35] tracking-[-0.035em] text-[#1F1E1C]">
          〈{movieTitle}〉와(과) 이어지는 개념을
          <br />
          수업자료에서 찾고 있어요
        </h2>

        <div className="mt-[12px] flex flex-wrap justify-center gap-[6px]">
          <span className="inline-flex items-center gap-[5px] rounded-full border border-[#1F1E1C]/[0.08] bg-white/65 py-[6px] pr-[10px] pl-[8px] text-[12px] font-semibold text-[#55524A]">
            <Film className="h-[14px] w-[14px]" aria-hidden="true" />
            <span className="max-w-[160px] truncate">{movieTitle}</span>
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-full border border-[#1F1E1C]/[0.08] bg-white/65 py-[6px] pr-[10px] pl-[8px] text-[12px] font-semibold text-[#55524A]">
            <FileText className="h-[14px] w-[14px]" aria-hidden="true" />
            <span>수업자료 {fileCount}개</span>
          </span>
        </div>

        <ul
          aria-live="polite"
          className="mt-[26px] list-none rounded-[24px] border border-[#1F1E1C]/[0.06] bg-[#FBF8F0]/85 px-[18px] py-[8px]"
        >
          {steps.map((label, idx) => {
            const stepNum = idx + 1;
            const isDone = activeStep > stepNum;
            const isOn = activeStep === stepNum;

            return (
              <li
                key={label}
                className={`flex items-center gap-3 py-3 text-[14px] font-semibold transition-colors duration-300 ${
                  idx > 0 ? 'border-t border-[#ECE5D2]' : ''
                } ${isDone || isOn ? 'text-[#1F1E1C]' : 'text-[#8A857A]'}`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border-2 transition-all duration-300 ${
                    isDone
                      ? 'border-[#1F1E1C] bg-[#1F1E1C] text-[#F7D84A]'
                      : isOn
                        ? 'step-spin border-[#1F1E1C] border-r-transparent'
                        : 'border-[#D8D1BE]'
                  }`}
                >
                  {isDone && <Check className="h-[13px] w-[13px] stroke-[3]" />}
                </span>
                <span>{label}</span>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 text-center text-[12px] text-[#8A857A]">
          수업자료 밖의 이론은 가져오지 않아요
        </p>
      </div>
    </div>
  );
};
