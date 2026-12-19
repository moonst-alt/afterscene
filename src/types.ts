export type NoteMimeType = 'application/pdf' | 'text/plain';

export interface UploadedNote {
  id: string;
  name: string;
  mimeType: NoteMimeType;
  size: number;
  /** Base64 string (without data URL prefix) for PDFs, or plain UTF-8 text for TXT/MD files. */
  content: string;
  tabColor: string;
}

export type IllustrationKey =
  | 'absurd'
  | 'decon'
  | 'connot'
  | 'mirror'
  | 'gaze'
  | 'symbol';

export interface ConceptCardData {
  index: '01' | '02' | '03';
  title: string;
  en: string;
  src: string;
  def: string;
  concept: string;
  film: string;
  ill: IllustrationKey;
}

export type AppView = 'home' | 'loading' | 'list' | 'detail' | 'refuse';

export type RefuseReason = 'no_match' | 'file_error' | 'rate_limit' | 'error';

export interface ArchivedCard {
  id: string;
  movieTitle: string;
  sourceFiles: string[];
  savedAt: string;
  index: '01' | '02' | '03';
  title: string;
  en: string;
  src: string;
  def: string;
  concept: string;
  film: string;
  ill: IllustrationKey;
}
