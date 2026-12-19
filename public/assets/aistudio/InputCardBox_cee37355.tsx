import React, { useRef, useState } from 'react';
import { FileText, Film, Plus, X } from 'lucide-react';
import type { UploadedNote } from '../types';

interface InputCardBoxProps {
  notes: UploadedNote[];
  onAddNotes: (newNotes: UploadedNote[]) => void;
  onRemoveNote: (id: string) => void;
  movieTitle: string;
  onMovieTitleChange: (value: string) => void;
  inputWarning: string | null;
  disabled?: boolean;
}

const TAB_COLORS = ['#F9DA4A', '#F5E9B8', '#FAF5E4'];

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error('PDF 파일을 읽지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => reject(new Error('텍스트 파일을 읽지 못했습니다.'));
    reader.readAsText(file, 'utf-8');
  });
}

export const InputCardBox: React.FC<InputCardBoxProps> = ({
  notes,
  onAddNotes,
  onRemoveNote,
  movieTitle,
  onMovieTitleChange,
  inputWarning,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileWarning, setFileWarning] = useState<string | null>(null);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || disabled) return;
    setFileWarning(null);

    const parsedNotes: UploadedNote[] = [];
    let unsupportedCount = 0;
    let readErrorCount = 0;

    for (let i = 0; i < fileList.length; i += 1) {
      const file = fileList[i];
      const lowerName = file.name.toLowerCase();
      const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
      const isMd =
        file.type === 'text/markdown' ||
        file.type === 'text/x-markdown' ||
        lowerName.endsWith('.md') ||
        lowerName.endsWith('.markdown');
      const isTxt = file.type === 'text/plain' || lowerName.endsWith('.txt');

      if (!isPdf && !isTxt && !isMd) {
        unsupportedCount += 1;
        continue;
      }

      if (file.size === 0) {
        readErrorCount += 1;
        continue;
      }

      if (file.size > 15 * 1024 * 1024) {
        setFileWarning('파일당 최대 15MB까지 업로드할 수 있습니다.');
        continue;
      }

      try {
        const content = isPdf ? await readFileAsBase64(file) : await readFileAsText(file);
        if (!content || !content.trim()) {
          readErrorCount += 1;
          continue;
        }
        const colorIndex = (notes.length + parsedNotes.length) % TAB_COLORS.length;
        parsedNotes.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          mimeType: isPdf ? 'application/pdf' : 'text/plain',
          size: file.size,
          content,
          tabColor: TAB_COLORS[colorIndex],
        });
      } catch {
        readErrorCount += 1;
      }
    }

    if (readErrorCount > 0) {
      setFileWarning('수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.');
    } else if (unsupportedCount > 0 && parsedNotes.length === 0) {
      setFileWarning('PDF, TXT 또는 MD 파일만 업로드할 수 있습니다.');
    }

    if (parsedNotes.length > 0) {
      onAddNotes(parsedNotes);
    }

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    void processFiles(e.dataTransfer.files);
  };

  return (
    <div className="rounded-[24px] border border-[#1C1C1A]/[0.06] bg-[#FCFBF7]/92 divide-y divide-[#1C1C1A]/[0.06] shadow-[0_12px_34px_-18px_rgba(28,28,26,0.1)] backdrop-blur-md">
      {/* Top Section: Lecture Notes Upload */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`rounded-t-[24px] p-3 transition-colors ${
          isDragging ? 'bg-[#F5E9B8]/40' : ''
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt,.md,.markdown,application/pdf,text/plain,text/markdown"
          multiple
          disabled={disabled}
          className="hidden"
          onChange={(e) => void processFiles(e.target.files)}
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5E9B8] text-[#1C1C1A]">
              <FileText className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-bold tracking-[-0.025em] text-[#3E3E3C]">
                  수업자료
                </span>
                {notes.length > 0 && (
                  <span className="text-[11px] font-semibold tabular-nums text-[#6E6B62]">
                    {notes.length}개 첨부됨
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] tracking-[-0.02em] text-[#7A776E]">
                PDF·TXT·MD · 이 자료 속 개념만 사용해요
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!disabled) inputRef.current?.click();
            }}
            disabled={disabled}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1C1C1A] px-3 py-1.5 text-[12px] font-semibold tracking-[-0.02em] text-white whitespace-nowrap transition-colors hover:bg-[#32322E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] disabled:opacity-50"
          >
            <Plus className="h-3 w-3" aria-hidden="true" />
            <span>추가</span>
          </button>
        </div>

        {/* Uploaded File List */}
        {notes.length > 0 && (
          <div
            aria-label="업로드된 수업자료 목록"
            className="mt-2 flex flex-wrap gap-1.5 pl-[46px]"
          >
            {notes.map((note) => (
              <div
                key={note.id}
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#1C1C1A]/10 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#3E3E3C]"
              >
                <span className="max-w-[130px] truncate">{note.name}</span>
                <span className="text-[9.5px] text-[#7A776E]">
                  {note.mimeType === 'application/pdf'
                    ? 'PDF'
                    : note.name.toLowerCase().endsWith('.md') ||
                        note.name.toLowerCase().endsWith('.markdown')
                      ? 'MD'
                      : 'TXT'}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveNote(note.id)}
                  disabled={disabled}
                  aria-label={`${note.name} 삭제`}
                  className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[#7A776E] hover:bg-[#FAF5E4] hover:text-[#1C1C1A]"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {fileWarning && (
          <p className="mt-1.5 pl-[46px] text-[11px] font-medium text-red-700" role="alert">
            {fileWarning}
          </p>
        )}
      </div>

      {/* Bottom Section: Movie Title Input */}
      <div className="p-3">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F8D849] text-[#1C1C1A]">
            <Film className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <label
              htmlFor="movie-title-input"
              className="block text-[13.5px] font-bold tracking-[-0.025em] text-[#3E3E3C]"
            >
              분석할 영화
            </label>
            <input
              id="movie-title-input"
              type="text"
              value={movieTitle}
              onChange={(e) => onMovieTitleChange(e.target.value)}
              disabled={disabled}
              placeholder="영화 제목 입력 (예: 호프)"
              className="w-full rounded-xl border border-[#1C1C1A]/[0.08] bg-white px-3 py-2 text-[12.5px] tracking-[-0.02em] text-[#3E3E3C] placeholder:text-[#9E9B92] focus:border-[#1C1C1A]/35 focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        {inputWarning && (
          <p
            className="mt-1.5 pl-[46px] text-[11px] font-medium text-red-700"
            role="alert"
          >
            {inputWarning}
          </p>
        )}
      </div>
    </div>
  );
};
