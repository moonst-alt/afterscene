import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface IncomingNote {
  name: string;
  mimeType: 'application/pdf' | 'text/plain';
  content: string;
}

type IllustrationKey =
  | 'absurd'
  | 'decon'
  | 'connot'
  | 'mirror'
  | 'gaze'
  | 'symbol';

interface RawConceptItem {
  title?: string;
  en?: string;
  src?: string;
  def?: string;
  concept?: string;
  film?: string;
  ill?: string;
  relevance?: number;
}

interface GeminiAnalysisObjectPayload {
  hasMatch?: boolean;
  concepts?: RawConceptItem[];
}

const VALID_ILL_KEYS: Set<IllustrationKey> = new Set([
  'absurd',
  'decon',
  'connot',
  'mirror',
  'gaze',
  'symbol',
]);

const SYSTEM_INSTRUCTION = `너는 대학 영문학·영화 비평 전공생을 위한 엄격한 강의록 기반 영화 해석 큐레이션 엔진이다.

[절대 원칙]
1. 출처 엄수: 반드시 사용자가 업로드한 강의록 파일들 안에 실제로 등장하는 개념·이론·용어만 사용한다. 강의록에 없는 외부 이론, 임의 배경지식, 추측성 표현("~인 것 같다", "~일 수 있다")은 절대 금지한다.
2. 영화 검증 및 연관성 60% 필터링:
   - Google Search 도구로 입력된 영화 제목의 실제 존재 여부, 줄거리, 인물, 핵심 장면, 상징을 정확히 확인한다.
   - 존재하지 않는 작품이거나 오타/초성 등으로 특정 작품을 특정할 수 없는 경우, 또는 강의록 속 개념과 영화 사이의 비평적 연관성(relevance)이 60% 미만인 경우에는 억지로 연결하지 말고 과감히 버린다.
   - 60% 이상 확실히 연결되는 개념만 최대 3개(1~2개만 맞으면 나온 수만큼, 없으면 빈 배열 []) 반환한다.
3. 문체 및 구성:
   - 한국어로 작성하며, 원어 개념명(en)을 영문/원어로 병기한다.
   - def(한눈에 보는 정의): 1~2문장, "~하는 개념이에요." 또는 "~을 포착하는 시선이에요." 어조.
   - concept(개념 다시 보기): 강의록에 설명된 해당 개념의 핵심을 2~3문장으로 명료하게 정리.
   - film(작품에 비춰 보면): 영화의 구체적인 설정, 인물 행동, 장면, 제목/상징을 짚어 강의록 개념과 비평적으로 연결하는 3~4문장의 심층 해설.
   - src: 해당 개념이 나온 업로드 강의록의 파일명(확장자 제외 또는 파일명).
   - ill: 다음 중 개념의 시각적 구조와 가장 어울리는 키 하나를 선택 ("absurd" | "decon" | "connot" | "mirror" | "gaze" | "symbol").
4. 출력 형식:
   - 마크다운 코드 펜스(\`\`\`)나 부연 설명 없이 순수 JSON 배열만 출력한다.
   - 형식: [{"title":"","en":"","src":"","def":"","concept":"","film":"","ill":"absurd","relevance":85}]`;

const CONCEPT_ARRAY_SCHEMA = {
  type: 'array' as const,
  items: {
    type: 'object' as const,
    properties: {
      title: { type: 'string' as const },
      en: { type: 'string' as const },
      src: { type: 'string' as const },
      def: { type: 'string' as const },
      concept: { type: 'string' as const },
      film: { type: 'string' as const },
      ill: { type: 'string' as const },
      relevance: { type: 'number' as const },
    },
    required: ['title', 'en', 'src', 'def', 'concept', 'film', 'ill', 'relevance'],
  },
};

function getErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (err && typeof err === 'object') {
    const record = err as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message) {
      return record.message;
    }
    try {
      return JSON.stringify(err);
    } catch {
      return '알 수 없는 객체 오류';
    }
  }
  if (typeof err === 'string' && err) {
    return err;
  }
  return '알 수 없는 오류';
}

function isQuotaOrRateLimitError(err: unknown): boolean {
  if (!err) return false;
  const fullText = getErrorMessage(err).toUpperCase();
  if (typeof err === 'object') {
    const record = err as Record<string, unknown>;
    const status = typeof record.status === 'number' ? record.status : undefined;
    const code = typeof record.code === 'number' ? record.code : undefined;
    if (status === 429 || code === 429) {
      return true;
    }
  }
  return (
    fullText.includes('429') ||
    fullText.includes('RESOURCE_EXHAUSTED') ||
    fullText.includes('QUOTA') ||
    fullText.includes('RATE LIMIT') ||
    fullText.includes('RATE_LIMIT')
  );
}

function isFileReadOrDocumentError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as Record<string, unknown>;
  const status = typeof record.status === 'number' ? record.status : undefined;
  const code = typeof record.code === 'number' ? record.code : undefined;
  const message = typeof record.message === 'string' ? record.message.toUpperCase() : '';
  if (status !== 400 && code !== 400 && status !== 422) return false;
  return (
    message.includes('PDF') ||
    message.includes('DOCUMENT') ||
    message.includes('INLINE_DATA') ||
    message.includes('INLINEDATA') ||
    message.includes('BASE64') ||
    message.includes('DECODE') ||
    message.includes('CORRUPT') ||
    message.includes('UNABLE TO PROCESS INPUT') ||
    message.includes('UNSUPPORTED MIME')
  );
}

function sanitizeBase64Payload(raw: string): string | null {
  const trimmed = raw.trim();
  const commaIdx = trimmed.indexOf(',');
  const stripped =
    trimmed.startsWith('data:') && commaIdx >= 0 ? trimmed.slice(commaIdx + 1) : trimmed;
  const compact = stripped.replace(/\s+/g, '');
  if (!compact || !/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) {
    return null;
  }
  try {
    const buf = Buffer.from(compact, 'base64');
    if (buf.length === 0) return null;
    return compact;
  } catch {
    return null;
  }
}

function extractConceptsFromRawText(rawText: string): RawConceptItem[] {
  const withoutFences = rawText
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  const tryParse = (input: string): unknown => JSON.parse(input);

  let parsed: unknown;
  try {
    parsed = tryParse(withoutFences);
  } catch {
    const arrayStart = withoutFences.indexOf('[');
    const arrayEnd = withoutFences.lastIndexOf(']');
    const objStart = withoutFences.indexOf('{');
    const objEnd = withoutFences.lastIndexOf('}');

    if (
      arrayStart >= 0 &&
      arrayEnd > arrayStart &&
      (objStart < 0 || arrayStart < objStart)
    ) {
      parsed = tryParse(withoutFences.slice(arrayStart, arrayEnd + 1));
    } else if (objStart >= 0 && objEnd > objStart) {
      parsed = tryParse(withoutFences.slice(objStart, objEnd + 1));
    } else if (arrayStart >= 0 && arrayEnd > arrayStart) {
      parsed = tryParse(withoutFences.slice(arrayStart, arrayEnd + 1));
    } else {
      throw new Error('JSON 형식을 추출하지 못했습니다.');
    }
  }

  if (Array.isArray(parsed)) {
    return parsed as RawConceptItem[];
  }

  if (parsed && typeof parsed === 'object') {
    const obj = parsed as GeminiAnalysisObjectPayload;
    if (obj.hasMatch === false) {
      return [];
    }
    if (Array.isArray(obj.concepts)) {
      return obj.concepts;
    }
  }

  throw new Error('예상된 JSON 배열 구조가 아닙니다.');
}

function stripExtension(filename: string): string {
  return filename.replace(/\.(pdf|txt|md|markdown)$/i, '').trim() || filename;
}

function pickIllustration(rawIll: string | undefined, idx: number): IllustrationKey {
  if (rawIll && VALID_ILL_KEYS.has(rawIll as IllustrationKey)) {
    return rawIll as IllustrationKey;
  }
  const fallbackOrder: IllustrationKey[] = ['absurd', 'decon', 'connot'];
  return fallbackOrder[idx % fallbackOrder.length];
}

type InteractionInputBlock =
  | { type: 'text'; text: string }
  | { type: 'document'; mime_type: 'application/pdf'; data: string };

async function runAnalysisWithFallback(
  ai: GoogleGenAI,
  inputBlocks: InteractionInputBlock[]
): Promise<string> {
  const candidates: Array<{
    model: string;
    thinkingLevel?: 'low' | 'minimal';
  }> = [
    { model: 'gemini-helium', thinkingLevel: 'low' },
    { model: 'gemini-3.5-flash-lite' },
  ];

  let lastError: unknown;

  for (const candidate of candidates) {
    try {
      const interaction = await ai.interactions.create({
        model: candidate.model,
        input: inputBlocks,
        system_instruction: SYSTEM_INSTRUCTION,
        tools: [{ type: 'google_search' }],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: CONCEPT_ARRAY_SCHEMA,
        },
        ...(candidate.thinkingLevel
          ? { generation_config: { thinking_level: candidate.thinkingLevel } }
          : {}),
        store: false,
      });

      return (interaction.output_text ?? '').trim();
    } catch (err) {
      lastError = err;
      if (isFileReadOrDocumentError(err)) {
        throw err;
      }
      if (isQuotaOrRateLimitError(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  console.log(
    `GEMINI_API_KEY loaded: ${Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim())}`
  );

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        console.error('[/api/analyze] GEMINI_API_KEY is not configured.');
        res.status(500).json({
          message: '잠시 후 다시 시도해 주세요',
        });
        return;
      }

      const body = req.body as { movieTitle?: unknown; notes?: unknown };
      const movieTitle = typeof body.movieTitle === 'string' ? body.movieTitle.trim() : '';
      const notes = Array.isArray(body.notes) ? (body.notes as IncomingNote[]) : [];

      if (!movieTitle || notes.length === 0) {
        res.status(400).json({ message: '강의록 파일과 영화 제목을 모두 입력해 주세요.' });
        return;
      }

      const inputBlocks: InteractionInputBlock[] = [];
      const seenPayloads = new Set<string>();
      const validFileNames: string[] = [];

      for (const note of notes) {
        if (!note || typeof note.content !== 'string' || typeof note.name !== 'string') {
          res.status(422).json({
            errorCode: 'FILE_READ_ERROR',
            message: '수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.',
          });
          return;
        }
        if (note.mimeType === 'application/pdf') {
          const validBase64 = sanitizeBase64Payload(note.content);
          if (!validBase64) {
            res.status(422).json({
              errorCode: 'FILE_READ_ERROR',
              message: '수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.',
            });
            return;
          }
          const dedupKey = `pdf:${validBase64.length}:${validBase64.slice(0, 64)}`;
          if (seenPayloads.has(dedupKey)) {
            continue;
          }
          seenPayloads.add(dedupKey);
          const cleanName = stripExtension(note.name);
          validFileNames.push(cleanName);
          inputBlocks.push({
            type: 'text',
            text: `[강의록 파일명: ${cleanName}]`,
          });
          inputBlocks.push({
            type: 'document',
            mime_type: 'application/pdf',
            data: validBase64,
          });
        } else {
          const normalizedText = note.content
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .trim();
          if (!normalizedText) {
            res.status(422).json({
              errorCode: 'FILE_READ_ERROR',
              message: '수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.',
            });
            return;
          }
          const dedupKey = `txt:${normalizedText}`;
          if (seenPayloads.has(dedupKey)) {
            continue;
          }
          seenPayloads.add(dedupKey);
          const cleanName = stripExtension(note.name);
          validFileNames.push(cleanName);
          inputBlocks.push({
            type: 'text',
            text: `[강의록 파일명: ${cleanName}]\n${normalizedText}`,
          });
        }
      }

      if (validFileNames.length === 0 || inputBlocks.length === 0) {
        res.status(422).json({
          errorCode: 'FILE_READ_ERROR',
          message: '수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.',
        });
        return;
      }

      inputBlocks.push({
        type: 'text',
        text: `업로드된 강의록 파일 목록: ${validFileNames.join(', ')}\n영화 "${movieTitle}"을(를) 위 강의록 속 개념만으로 비평적으로 연결하라. 연관성이 60% 미만인 개념은 제외하고 최대 3개(없으면 [])를 순수 JSON 배열로 출력하라.`,
      });

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const rawText = await runAnalysisWithFallback(ai, inputBlocks);
      if (!rawText) {
        res.status(200).json({ hasMatch: false, concepts: [] });
        return;
      }

      let rawConcepts: RawConceptItem[];
      try {
        rawConcepts = extractConceptsFromRawText(rawText);
      } catch (parseErr) {
        console.error('[/api/analyze] JSON parse error:', getErrorMessage(parseErr));
        res.status(500).json({
          message: '잠시 후 다시 시도해 주세요',
        });
        return;
      }

      if (!Array.isArray(rawConcepts) || rawConcepts.length === 0) {
        res.status(200).json({ hasMatch: false, concepts: [] });
        return;
      }

      const indices: Array<'01' | '02' | '03'> = ['01', '02', '03'];
      const validConcepts = rawConcepts
        .filter((item) => {
          if (typeof item.relevance === 'number' && item.relevance < 60) {
            return false;
          }
          return true;
        })
        .slice(0, 3)
        .map((item, idx) => ({
          title: (item.title ?? '').trim(),
          en: (item.en ?? '').trim(),
          src: stripExtension((item.src ?? '').trim()) || validFileNames[0] || '수업자료',
          def: (item.def ?? '').trim(),
          concept: (item.concept ?? '').trim(),
          film: (item.film ?? '').trim(),
          ill: pickIllustration(item.ill, idx),
        }))
        .filter((c) => c.title && c.def && c.concept && c.film)
        .map((c, idx) => ({
          index: indices[idx] ?? '01',
          ...c,
        }));

      if (validConcepts.length === 0) {
        res.status(200).json({ hasMatch: false, concepts: [] });
        return;
      }

      res.status(200).json({ hasMatch: true, concepts: validConcepts });
    } catch (err) {
      const detail = getErrorMessage(err);
      if (isFileReadOrDocumentError(err)) {
        console.warn('[/api/analyze] Document read error:', detail);
        res.status(422).json({
          errorCode: 'FILE_READ_ERROR',
          message: '수업자료를 읽을 수 없습니다. 파일을 다시 확인해 주세요.',
        });
        return;
      }
      if (isQuotaOrRateLimitError(err)) {
        console.warn('[/api/analyze] Rate limit / quota exceeded:', detail);
        res.status(429).json({
          message:
            '현재 AI 사용 한도를 초과했습니다. Settings > Secrets에서 API 키/요금제를 확인하거나 잠시 후 다시 시도해 주세요.',
        });
        return;
      }
      console.error('[/api/analyze] Error:', detail);
      res.status(500).json({ message: '잠시 후 다시 시도해 주세요' });
    }
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
    console.error('[/api] Middleware error:', getErrorMessage(err));
    const status =
      err && typeof err === 'object' && typeof (err as { status?: unknown }).status === 'number'
        ? ((err as { status: number }).status)
        : 500;
    if (status === 429 || isQuotaOrRateLimitError(err)) {
      res.status(429).json({
        message:
          '현재 AI 사용 한도를 초과했습니다. Settings > Secrets에서 API 키/요금제를 확인하거나 잠시 후 다시 시도해 주세요.',
      });
      return;
    }
    res.status(500).json({
      message: '잠시 후 다시 시도해 주세요',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AfterScene server listening on http://localhost:${PORT}`);
  });
}

startServer();
