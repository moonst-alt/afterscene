import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, FileText, Lock } from 'lucide-react';
import { ArchiveDock } from './components/ArchiveDock';
import { ConceptDetailView } from './components/ConceptDetailView';
import { AfterSceneLogo, ArchiveBoxButton } from './components/IconsAndIllustrations';
import { InputCardBox } from './components/InputCardBox';
import { LoadingView } from './components/LoadingView';
import { PreviewCards } from './components/PreviewCards';
import { RefuseView } from './components/RefuseView';
import { ResultListView } from './components/ResultListView';
import type {
  AppView,
  ArchivedCard,
  ConceptCardData,
  RefuseReason,
  UploadedNote,
} from './types';

const ARCHIVE_STORAGE_KEY = 'afterscene_archive_v2';
const LOCK_DURATION_SECONDS = 30;

function loadArchiveFromStorage(): ArchivedCard[] {
  try {
    const raw = window.localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ArchivedCard =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.movieTitle === 'string' &&
        typeof item.title === 'string' &&
        typeof item.concept === 'string' &&
        typeof item.film === 'string'
    );
  } catch {
    return [];
  }
}

interface ToastState {
  id: number;
  text: string;
  icon?: 'lock' | 'check' | 'doc';
}

export default function App() {
  const [notes, setNotes] = useState<UploadedNote[]>([]);
  const [movieTitle, setMovieTitle] = useState('');
  const [analyzedMovieTitle, setAnalyzedMovieTitle] = useState('');
  const [analyzedFileCount, setAnalyzedFileCount] = useState(0);

  const [view, setView] = useState<AppView>('home');
  const [loadingStep, setLoadingStep] = useState(1);
  const [refuseReason, setRefuseReason] = useState<RefuseReason>('no_match');
  const [cards, setCards] = useState<ConceptCardData[]>([]);
  const [detailIndex, setDetailIndex] = useState(0);

  const [unlocked, setUnlocked] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(LOCK_DURATION_SECONDS);
  const lockEndAtRef = useRef<number>(0);
  const timerIntervalRef = useRef<number | null>(null);

  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [archive, setArchive] = useState<ArchivedCard[]>(() => loadArchiveFromStorage());
  const [toast, setToast] = useState<ToastState | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const isAnalyzingRef = useRef(false);
  const analysisSessionRef = useRef(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [archive]);

  const showToast = useCallback((text: string, icon?: 'lock' | 'check' | 'doc', ms = 2200) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ id, text, icon });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, ms);
  }, []);

  const stopLockTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const startLockTimer = useCallback(() => {
    stopLockTimer();
    setUnlocked(false);
    setJustUnlocked(false);
    setRemainingSeconds(LOCK_DURATION_SECONDS);
    lockEndAtRef.current = Date.now() + LOCK_DURATION_SECONDS * 1000;

    timerIntervalRef.current = window.setInterval(() => {
      const left = Math.max(0, (lockEndAtRef.current - Date.now()) / 1000);
      setRemainingSeconds(left);
      if (left <= 0) {
        stopLockTimer();
        setUnlocked(true);
        setJustUnlocked(true);
        showToast('심층 해설이 열렸어요', 'check');
      }
    }, 200);
  }, [showToast, stopLockTimer]);

  useEffect(() => {
    return () => {
      stopLockTimer();
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [stopLockTimer]);

  const handleAddNotes = (newNotes: UploadedNote[]) => {
    setInputWarning(null);
    setNotes((prev) => [...prev, ...newNotes]);
  };

  const handleRemoveNote = (id: string) => {
    setNotes((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGoHome = () => {
    analysisSessionRef.current += 1;
    isAnalyzingRef.current = false;
    stopLockTimer();
    setView('home');
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnalyzingRef.current || view === 'loading') return;

    const trimmedTitle = movieTitle.trim();
    if (notes.length === 0) {
      setInputWarning('수업자료를 추가해 주세요.');
      showToast('수업자료를 추가해 주세요.');
      return;
    }
    if (!trimmedTitle) {
      setInputWarning('제목을 입력해 주세요.');
      showToast('제목을 입력해 주세요.');
      return;
    }

    const hasInvalidNote = notes.some((n) => !n.content || !n.content.trim());
    if (hasInvalidNote) {
      setInputWarning(null);
      setAnalyzedMovieTitle(trimmedTitle);
      setAnalyzedFileCount(notes.length);
      setRefuseReason('file_error');
      setCards([]);
      setView('refuse');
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

    const sessionId = ++analysisSessionRef.current;
    isAnalyzingRef.current = true;
    setInputWarning(null);
    setAnalyzedMovieTitle(trimmedTitle);
    setAnalyzedFileCount(notesPayload.length);
    setCards([]);
    setDetailIndex(0);
    setLoadingStep(1);
    setView('loading');

    const stepTimer1 = window.setTimeout(() => {
      if (analysisSessionRef.current === sessionId) setLoadingStep(2);
    }, 900);
    const stepTimer2 = window.setTimeout(() => {
      if (analysisSessionRef.current === sessionId) setLoadingStep(3);
    }, 1900);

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

      if (analysisSessionRef.current !== sessionId) return;

      window.clearTimeout(stepTimer1);
      window.clearTimeout(stepTimer2);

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
          // Ignore JSON parse failure
        }

        const upperMsg = serverMessage.toUpperCase();
        const isQuotaError =
          response.status === 429 ||
          upperMsg.includes('RESOURCE_EXHAUSTED') ||
          upperMsg.includes('QUOTA') ||
          upperMsg.includes('RATE LIMIT');

        if (response.status === 422 || errorCode === 'FILE_READ_ERROR') {
          setRefuseReason('file_error');
        } else if (isQuotaError) {
          setRefuseReason('rate_limit');
        } else {
          setRefuseReason('error');
        }
        setView('refuse');
        return;
      }

      const data = (await response.json()) as {
        hasMatch?: boolean;
        concepts?: ConceptCardData[];
      };

      if (analysisSessionRef.current !== sessionId) return;

      setLoadingStep(4);
      await new Promise((resolve) => window.setTimeout(resolve, 350));
      if (analysisSessionRef.current !== sessionId) return;

      if (!data.hasMatch || !Array.isArray(data.concepts) || data.concepts.length === 0) {
        setRefuseReason('no_match');
        setView('refuse');
        return;
      }

      setCards(data.concepts);
      setView('list');
      startLockTimer();
    } catch (err) {
      if (analysisSessionRef.current !== sessionId) return;
      window.clearTimeout(stepTimer1);
      window.clearTimeout(stepTimer2);
      const upperMsg = (err instanceof Error ? err.message : String(err)).toUpperCase();
      if (
        upperMsg.includes('429') ||
        upperMsg.includes('RESOURCE_EXHAUSTED') ||
        upperMsg.includes('QUOTA') ||
        upperMsg.includes('RATE LIMIT')
      ) {
        setRefuseReason('rate_limit');
      } else {
        setRefuseReason('error');
      }
      setView('refuse');
    } finally {
      if (analysisSessionRef.current === sessionId) {
        isAnalyzingRef.current = false;
      }
    }
  };

  const isCardSaved = (card: ConceptCardData) =>
    archive.some(
      (item) =>
        item.movieTitle === analyzedMovieTitle &&
        item.title === card.title &&
        item.index === card.index
    );

  const handleToggleSaveCard = (card: ConceptCardData) => {
    const existing = archive.find(
      (item) =>
        item.movieTitle === analyzedMovieTitle &&
        item.title === card.title &&
        item.index === card.index
    );

    if (existing) {
      setArchive((prev) => prev.filter((item) => item.id !== existing.id));
      showToast('저장함에서 뺐어요');
      return;
    }

    const newItem: ArchivedCard = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      movieTitle: analyzedMovieTitle,
      sourceFiles: notes.map((n) => n.name),
      savedAt: new Date().toISOString(),
      index: card.index,
      title: card.title,
      en: card.en,
      src: card.src,
      def: card.def,
      concept: card.concept,
      film: card.film,
      ill: card.ill,
    };

    setArchive((prev) => [newItem, ...prev]);
    showToast('저장함에 담았어요', 'check');
  };

  const handleSelectArchived = (item: ArchivedCard) => {
    setIsArchiveOpen(false);
    stopLockTimer();
    setUnlocked(true);

    const matchIndex = cards.findIndex(
      (c) => analyzedMovieTitle === item.movieTitle && c.title === item.title && c.index === item.index
    );

    if (matchIndex >= 0) {
      setDetailIndex(matchIndex);
    } else {
      const sameMovieCards: ConceptCardData[] = archive
        .filter((a) => a.movieTitle === item.movieTitle)
        .map((a) => ({
          index: a.index,
          title: a.title,
          en: a.en,
          src: a.src,
          def: a.def,
          concept: a.concept,
          film: a.film,
          ill: a.ill,
        }));

      const nextCards =
        sameMovieCards.length > 0
          ? sameMovieCards
          : [
              {
                index: item.index,
                title: item.title,
                en: item.en,
                src: item.src,
                def: item.def,
                concept: item.concept,
                film: item.film,
                ill: item.ill,
              },
            ];

      const idxInNext = nextCards.findIndex(
        (c) => c.title === item.title && c.index === item.index
      );

      setAnalyzedMovieTitle(item.movieTitle);
      setAnalyzedFileCount(item.sourceFiles.length || 1);
      setCards(nextCards);
      setDetailIndex(idxInNext >= 0 ? idxInNext : 0);
    }

    setView('detail');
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
      'AfterScene — 강의록 기반 영화 비평 저장함',
      `내보내기 일시: ${new Date().toLocaleString('ko-KR')}`,
      '============================================================',
      '',
    ];

    archive.forEach((item, idx) => {
      lines.push(`[${idx + 1}] 영화: 〈${item.movieTitle}〉`);
      lines.push(
        `개념 (CONCEPT ${item.index}): ${item.title}${item.en ? ` (${item.en})` : ''}`
      );
      lines.push(`출처 강의록: ${item.src}`);
      lines.push(`정의: ${item.def}`);
      lines.push(`개념 다시 보기: ${item.concept}`);
      lines.push(`작품에 비춰 보면: ${item.film}`);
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
    <div className="flex min-h-screen w-full justify-center bg-[#ECE9E1]">
      {/* Mobile-centered AfterScene Viewport */}
      <div className="afterscene-screen relative flex min-h-screen w-full max-w-[420px] flex-col overflow-hidden shadow-[0_24px_70px_-24px_rgba(31,30,28,0.18)]">
        {/* Top-right translucent yellow circle accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[118px] -right-[130px] z-0 h-[300px] w-[300px] rounded-full bg-[#F8DB66] opacity-50"
        />

        {view === 'home' && (
          <>
            <header className="relative z-10 flex h-[66px] items-center justify-between px-[18px] pt-[6px]">
              <AfterSceneLogo onClick={handleGoHome} />
              <ArchiveBoxButton
                count={archive.length}
                onClick={() => setIsArchiveOpen(true)}
              />
            </header>

            <form
              onSubmit={(e) => void handleAnalyze(e)}
              className="relative z-10 flex flex-1 flex-col justify-between gap-5 px-6 pt-3 pb-6"
            >
              <div className="space-y-6">
                <div className="space-y-2.5 text-left">
                  <h1 className="text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#1F1E1C]">
                    AfterScene.
                  </h1>
                  <div className="space-y-0.5">
                    <p className="text-[20px] font-bold leading-[1.35] tracking-[-0.03em] text-[#1F1E1C]">
                      수업에서 배운 비평 개념으로
                    </p>
                    <p className="text-[20px] font-medium leading-[1.35] tracking-[-0.03em] text-[#55524A]">
                      오늘 본 영화를 다시 읽어요
                    </p>
                  </div>
                </div>

                <PreviewCards />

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
                  disabled={false}
                />
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="submit"
                  className="flex w-full items-center justify-between rounded-full bg-[#1F1E1C] py-1.5 pr-1.5 pl-6 shadow-[0_14px_30px_-14px_rgba(31,30,28,0.4)] transition-colors hover:bg-[#2F2D2A] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F1E1C]"
                >
                  <span className="text-[15px] font-bold tracking-[-0.02em] text-white">
                    개념 카드 3장 뽑기
                  </span>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7D84A] text-[#1F1E1C]">
                    <ArrowRight className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
                  </span>
                </button>

                <p className="text-center text-[11.5px] tracking-[-0.02em] text-[#55524A]">
                  수업자료와 영화 제목을 모두 넣으면 시작할 수 있어요
                </p>
              </div>
            </form>
          </>
        )}

        {view === 'loading' && (
          <LoadingView
            movieTitle={analyzedMovieTitle}
            fileCount={analyzedFileCount}
            activeStep={loadingStep}
            savedCount={archive.length}
            onGoHome={handleGoHome}
            onOpenArchive={() => setIsArchiveOpen(true)}
          />
        )}

        {view === 'list' && (
          <ResultListView
            movieTitle={analyzedMovieTitle}
            fileCount={analyzedFileCount}
            cards={cards}
            unlocked={unlocked}
            remainingSeconds={remainingSeconds}
            totalDuration={LOCK_DURATION_SECONDS}
            justUnlocked={justUnlocked}
            savedCount={archive.length}
            onGoHome={handleGoHome}
            onOpenArchive={() => setIsArchiveOpen(true)}
            onOpenDetail={(idx) => {
              setDetailIndex(idx);
              setView('detail');
            }}
            onShowToast={(txt, icon) => showToast(txt, icon)}
          />
        )}

        {view === 'detail' && (
          <ConceptDetailView
            movieTitle={analyzedMovieTitle}
            cards={cards}
            currentIndex={detailIndex}
            isSaved={isCardSaved}
            savedCount={archive.length}
            onBackToList={() => {
              setJustUnlocked(false);
              setView('list');
            }}
            onOpenArchive={() => setIsArchiveOpen(true)}
            onToggleSave={handleToggleSaveCard}
            onNextCard={() =>
              setDetailIndex((prev) => (cards.length > 0 ? (prev + 1) % cards.length : 0))
            }
            onShowToast={(txt, icon) => showToast(txt, icon)}
          />
        )}

        {view === 'refuse' && (
          <RefuseView
            movieTitle={analyzedMovieTitle}
            fileCount={analyzedFileCount}
            reason={refuseReason}
            savedCount={archive.length}
            onGoHome={handleGoHome}
            onOpenArchive={() => setIsArchiveOpen(true)}
          />
        )}

        {/* Toast Notification */}
        <div
          role="status"
          aria-live="polite"
          className={`pointer-events-none fixed bottom-[92px] left-1/2 z-40 flex max-w-[380px] -translate-x-1/2 items-center gap-[7px] rounded-full bg-[#1F1E1C] px-4 py-[11px] text-[13px] font-semibold whitespace-nowrap text-white shadow-[0_10px_24px_-10px_rgba(0,0,0,0.5)] transition-all duration-300 ${
            toast ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          {toast?.icon === 'lock' && <Lock className="h-[14px] w-[14px] shrink-0" aria-hidden="true" />}
          {toast?.icon === 'check' && (
            <Check className="h-[14px] w-[14px] shrink-0 stroke-[2.6]" aria-hidden="true" />
          )}
          {toast?.icon === 'doc' && (
            <FileText className="h-[14px] w-[14px] shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">{toast?.text}</span>
        </div>

        {/* Archive Bottom Sheet */}
        <ArchiveDock
          isOpen={isArchiveOpen}
          onClose={() => setIsArchiveOpen(false)}
          items={archive}
          onSelectItem={handleSelectArchived}
          onRemoveItem={handleRemoveArchived}
          onClearAll={handleClearArchive}
          onExportTxt={handleExportTxt}
        />
      </div>
    </div>
  );
}
