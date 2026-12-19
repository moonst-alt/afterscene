import React, { useEffect, useRef, useState } from 'react';
import { Archive, ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { ArchiveDock } from './components/ArchiveDock';
import { ConceptCardDeck } from './components/ConceptCardDeck';
import { InputCardBox } from './components/InputCardBox';
import { PreviewCards } from './components/PreviewCards';
import type {
  AnalysisStatus,
  ArchivedCard,
  ConceptCardData,
  UploadedNote,
} from './types';

const ARCHIVE_STORAGE_KEY = 'afterscene_archive_v1';

function loadArchiveFromStorage(): ArchivedCard[] {
  try {
    const raw = window.localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ArchivedCard[]) : [];
  } catch {
    return [];
  }
}

const AfterSceneMark: React.FC = () => (
  <svg
    viewBox="0 0 42 24"
    className="h-6 w-10 text-[#1C1C1A]"
    aria-label="AfterScene 로고"
  >
    <circle cx="4.5" cy="17.5" r="2.4" fill="currentColor" />
    <circle cx="10.5" cy="10" r="2.4" fill="currentColor" />
    <circle cx="13" cy="17.5" r="2.4" fill="currentColor" />
    <circle
      cx="26"
      cy="12.5"
      r="7"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
    />
    <circle cx="37" cy="6.5" r="1.4" fill="currentColor" />
  </svg>
);

export default function App() {
  const [notes, setNotes] = useState<UploadedNote[]>([]);
  const [movieTitle, setMovieTitle] = useState('');
  const [analyzedMovieTitle, setAnalyzedMovieTitle] = useState('');
  const [screen, setScreen] = useState<'input' | 'result'>('input');
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const isAnalyzingRef = useRef(false);
  const [cards, setCards] = useState<ConceptCardData[]>([]);
  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [archive, setArchive] = useState<ArchivedCard[]>(() => loadArchiveFromStorage());

  useEffect(() => {
    try {
      window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [archive]);

  const handleAddNotes = (newNotes: UploadedNote[]) => {
    setInputWarning(null);
    setNotes((prev) => [...prev, ...newNotes]);
  };

  const handleRemoveNote = (id: string) => {
    setNotes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzingRef.current || status === 'loading') return;

    const trimmedTitle = movieTitle.trim();
    if (notes.length === 0) {
      setInputWarning('먼저 PDF, TXT 또는 MD 수업자료를 추가해 주세요.');
      return;
    }
    if (!trimmedTitle) {
      setInputWarning('해석할 영화 제목을 입력해 주세요.');
      return;
    }

    const hasInvalidNote = notes.some(
      (n) => !n.content || !n.content.trim()
    );
    if (hasInvalidNote) {
      setInputWarning(null);
      setAnalyzedMovieTitle(trimmedTitle);
      setScreen('result');
      setStatus('file_error');
      setCards([]);
      return;
    }

    const seenNotes = new Set<string>();
    const notesPayload = notes
      .filter((n) => {
        const key = `${n.mimeType}:${n.content}`;
        if (seenNotes.has(key)) return false;
        seenNotes.add(key);
        return true;
      })
      .map((n) => ({
        name: n.name,
        mimeType: n.mimeType,
        content: n.content,
      }));

    isAnalyzingRef.current = true;
    setInputWarning(null);
    setAnalyzedMovieTitle(trimmedTitle);
    setScreen('result');
    setStatus('loading');
    setCards([]);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          movieTitle: trimmedTitle,
          notes: notesPayload,
        }),
      });

      if (!response.ok) {
        let errorCode: string | undefined;
        let serverMessage = '';
        try {
          const errBody = (await response.json()) as {
            errorCode?: string;
            message?: string;
          };
          errorCode = errBody.errorCode;
          serverMessage = typeof errBody.message === 'string' ? errBody.message : '';
        } catch {
          // Ignore JSON parse failure on non-JSON error responses
        }

        const upperMsg = serverMessage.toUpperCase();
        const isQuotaError =
          response.status === 429 ||
          upperMsg.includes('RESOURCE_EXHAUSTED') ||
          upperMsg.includes('QUOTA') ||
          upperMsg.includes('RATE LIMIT');

        if (response.status === 422 || errorCode === 'FILE_READ_ERROR') {
          setStatus('file_error');
        } else if (isQuotaError) {
          setStatus('rate_limit');
        } else {
          setStatus('error');
        }
        return;
      }

      const data = (await response.json()) as {
        hasMatch?: boolean;
        concepts?: ConceptCardData[];
      };

      if (!data.hasMatch || !Array.isArray(data.concepts) || data.concepts.length === 0) {
        setStatus('no_match');
        return;
      }

      setCards(data.concepts);
      setStatus('success');
    } catch (err) {
      const upperMsg = (err instanceof Error ? err.message : String(err)).toUpperCase();
      if (
        upperMsg.includes('429') ||
        upperMsg.includes('RESOURCE_EXHAUSTED') ||
        upperMsg.includes('QUOTA') ||
        upperMsg.includes('RATE LIMIT')
      ) {
        setStatus('rate_limit');
      } else {
        setStatus('error');
      }
    } finally {
      isAnalyzingRef.current = false;
    }
  };

  const handleGoBack = () => {
    setScreen('input');
    if (status === 'loading') {
      setStatus('idle');
    }
  };

  const isCardSaved = (card: ConceptCardData) =>
    archive.some(
      (item) =>
        item.movieTitle === analyzedMovieTitle &&
        item.conceptName === card.conceptName &&
        item.index === card.index
    );

  const handleSaveCard = (card: ConceptCardData) => {
    if (isCardSaved(card)) return;
    const newItem: ArchivedCard = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      movieTitle: analyzedMovieTitle,
      sourceFiles: notes.map((n) => n.name),
      savedAt: new Date().toISOString(),
      index: card.index,
      conceptName: card.conceptName,
      definitionHint: card.definitionHint,
      bullets: card.bullets,
    };
    setArchive((prev) => [newItem, ...prev]);
  };

  const handleRemoveArchived = (id: string) => {
    setArchive((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearArchive = () => {
    setArchive([]);
  };

  const handleExportTxt = () => {
    if (archive.length === 0) return;

    const lines: string[] = [
      'AfterScene — 강의록 기반 영화 비평 보관함',
      `내보내기 일시: ${new Date().toLocaleString('ko-KR')}`,
      '============================================================',
      '',
    ];

    archive.forEach((item, idx) => {
      lines.push(`[${idx + 1}] 영화: ${item.movieTitle}`);
      lines.push(`개념 (CONCEPT ${item.index}): ${item.conceptName}`);
      lines.push(`정의: ${item.definitionHint}`);
      if (item.sourceFiles.length > 0) {
        lines.push(`참조 강의록: ${item.sourceFiles.join(', ')}`);
      }
      lines.push('심층 해설:');
      item.bullets.forEach((bullet) => {
        lines.push(`  - ${bullet}`);
      });
      lines.push('------------------------------------------------------------');
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `AfterScene_Archive_${dateStamp}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen w-full bg-[#EFECE4] flex justify-center">
      {/* Mobile App Viewport (max-w-420px, centered, min-h-screen) */}
      <div className="relative flex min-h-screen w-full max-w-[420px] flex-col overflow-hidden bg-gradient-to-b from-[#F7E8AC] via-[#FAF5E4] to-[#F7E8AC] shadow-[0_24px_70px_-24px_rgba(28,28,26,0.18)]">
        {/* Subtle low-opacity light yellow circle graphic on upper-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 top-16 z-0 h-60 w-60 rounded-full bg-[#F9DA4A]/35"
        />

        {/* Top Header */}
        <header className="relative z-10 flex items-center justify-between px-6 pt-7 pb-3">
          {screen === 'input' ? (
            <AfterSceneMark />
          ) : (
            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex min-h-[44px] items-center gap-1.5 pr-3 text-[14px] font-semibold tracking-[-0.02em] text-[#1C1C1A] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
            >
              <ArrowLeft className="h-4 w-4 text-[#1C1C1A]" aria-hidden="true" />
              <span className="text-[#3E3E3C]">돌아가기</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsArchiveOpen(true)}
            aria-label={`보관함 열기 (${archive.length}개)`}
            className="relative inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#1C1C1A]/[0.06] bg-[#FAF7EE] text-[#1C1C1A] shadow-xs transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
          >
            <Archive className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#1C1C1A] px-1 text-[11px] font-bold tabular-nums text-white">
              {archive.length}
            </span>
          </button>
        </header>

        {screen === 'input' ? (
          <form
            onSubmit={(e) => void handleAnalyze(e)}
            className="relative z-10 flex flex-1 flex-col justify-between gap-5 px-6 pt-3 pb-6"
          >
            <div className="space-y-6">
              {/* Left-aligned Title & Two-Line Subtitle */}
              <div className="space-y-2.5 text-left">
                <h1 className="text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#3E3E3C]">
                  AfterScene.
                </h1>
                <div className="space-y-0.5">
                  <p className="text-[20px] font-bold leading-[1.35] tracking-[-0.03em] text-[#3E3E3C]">
                    수업에서 배운 비평 개념으로
                  </p>
                  <p className="text-[20px] font-medium leading-[1.35] tracking-[-0.03em] text-[#6E6B62]">
                    오늘 본 영화를 다시 읽어요
                  </p>
                </div>
              </div>

              {/* Result Preview (3 Concept Cards) */}
              <PreviewCards />

              {/* Main 2-Section Ivory Input Card */}
              <InputCardBox
                notes={notes}
                onAddNotes={handleAddNotes}
                onRemoveNote={handleRemoveNote}
                movieTitle={movieTitle}
                onMovieTitleChange={(val) => {
                  setMovieTitle(val);
                  if (inputWarning) setInputWarning(null);
                }}
                inputWarning={inputWarning}
                disabled={status === 'loading'}
              />
            </div>

            {/* Bottom Fixed Execution Pill CTA */}
            <div className="space-y-2.5 pt-2">
              <button
                type="submit"
                disabled={status === 'loading'}
                className="flex w-full items-center justify-between rounded-full bg-[#1C1C1A] py-1.5 pr-1.5 pl-6 shadow-[0_14px_30px_-14px_rgba(28,28,26,0.4)] transition-colors hover:bg-[#2A2A27] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="text-[15px] font-bold tracking-[-0.02em] text-white">
                  개념 카드 3장 뽑기
                </span>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F9DA4A] text-[#1C1C1A]">
                  <ArrowRight className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
                </span>
              </button>

              <p className="text-center text-[11.5px] tracking-[-0.02em] text-[#6E6B62]">
                수업자료와 영화 제목을 모두 넣으면 시작할 수 있어요
              </p>
            </div>
          </form>
        ) : (
          <main className="relative z-10 flex flex-1 flex-col px-6 pt-3 pb-7 overflow-y-auto no-scrollbar">
            {/* Result Screen Header */}
            <div className="mb-5 space-y-1 text-left">
              <h1 className="truncate text-[30px] font-bold leading-[1.15] tracking-[-0.03em] text-[#3E3E3C]">
                {analyzedMovieTitle}.
              </h1>
              <p className="text-[16px] font-medium leading-[1.35] tracking-[-0.025em] text-[#6E6B62]">
                업로드한 수업자료에서 도출한 비평 개념{' '}
                {status === 'success' && cards.length > 0 ? cards.length : 3}장
              </p>
            </div>

            {/* Loading State */}
            {status === 'loading' && (
              <div
                aria-live="polite"
                className="my-auto flex flex-col items-center justify-center gap-3 rounded-[24px] border border-[#1C1C1A]/[0.06] bg-[#FCFBF7]/85 px-6 py-16 text-center backdrop-blur-md"
              >
                <Loader2
                  className="h-6 w-6 animate-spin text-[#1C1C1A]"
                  aria-hidden="true"
                />
                <p className="text-[14px] font-medium tracking-[-0.02em] text-[#3E3E3C]">
                  수업자료 속 개념을 대조하고 있습니다
                </p>
              </div>
            )}

            {/* Exception 1: Unreadable File Data */}
            {status === 'file_error' && (
              <div
                role="alert"
                aria-live="assertive"
                className="my-auto rounded-[24px] border border-[#1C1C1A]/[0.08] bg-[#FCFBF7]/92 px-6 py-12 text-center backdrop-blur-md"
              >
                <p className="text-[15px] font-semibold tracking-[-0.02em] text-[#3E3E3C]">
                  수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.
                </p>
              </div>
            )}

            {/* Exception 2: Analyzed Successfully but 0 Connected Concepts */}
            {status === 'no_match' && (
              <div
                role="alert"
                aria-live="assertive"
                className="my-auto rounded-[24px] border border-[#1C1C1A]/[0.08] bg-[#FCFBF7]/92 px-6 py-12 text-center backdrop-blur-md"
              >
                <p className="text-[15px] font-semibold tracking-[-0.02em] text-[#3E3E3C]">
                  업로드한 강의록에서 해당 작품과 연결할 수 있는 개념을 찾지 못했습니다.
                </p>
              </div>
            )}

            {/* Exception 3: 429 Quota / Rate Limit Error */}
            {status === 'rate_limit' && (
              <div
                role="alert"
                aria-live="assertive"
                className="my-auto rounded-[24px] border border-[#1C1C1A]/[0.08] bg-[#FCFBF7]/92 px-6 py-12 text-center backdrop-blur-md"
              >
                <p className="text-[15px] font-semibold leading-[1.6] tracking-[-0.02em] text-[#3E3E3C]">
                  현재 AI 사용 한도를 초과했습니다. 1분 정도 뒤에 다시 시도하거나 수업자료 파일 개수를 줄여 주세요.
                </p>
              </div>
            )}

            {/* Exception 4: General Network / Server Error */}
            {status === 'error' && (
              <div
                role="alert"
                aria-live="assertive"
                className="my-auto rounded-[24px] border border-[#1C1C1A]/[0.08] bg-[#FCFBF7]/92 px-6 py-12 text-center backdrop-blur-md"
              >
                <p className="text-[15px] font-semibold tracking-[-0.02em] text-[#3E3E3C]">
                  잠시 후 다시 시도해 주세요
                </p>
              </div>
            )}

            {/* 3 Swipeable Result Flip Cards */}
            {status === 'success' && cards.length > 0 && (
              <ConceptCardDeck
                cards={cards}
                isCardSaved={isCardSaved}
                onSaveCard={handleSaveCard}
              />
            )}
          </main>
        )}

        {/* Archive Bottom Sheet */}
        <ArchiveDock
          isOpen={isArchiveOpen}
          onClose={() => setIsArchiveOpen(false)}
          items={archive}
          onRemoveItem={handleRemoveArchived}
          onClearAll={handleClearArchive}
          onExportTxt={handleExportTxt}
        />
      </div>
    </div>
  );
}
