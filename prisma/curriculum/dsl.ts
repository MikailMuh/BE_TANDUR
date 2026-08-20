/**
 * Tiny authoring DSL for Kelas Tandur content. Keeps the curriculum files
 * readable as *content* instead of as Prisma payloads -- the seeder
 * (prisma/seed-curriculum.ts) is what turns these into rows.
 */
import { Commodity, LessonType, VideoKind } from '@prisma/client';

const KEYS = ['A', 'B', 'C', 'D'];

export type Block =
  | { type: 'HEADING'; text: string }
  | { type: 'PARAGRAPH'; text: string }
  | { type: 'CALLOUT'; variant: 'TIP' | 'MISTAKE'; title: string; text: string };

export interface QuestionSeed {
  prompt: string;
  options: { key: string; text: string }[];
  correctAnswer: string;
  explanation?: string;
}

export interface LessonSeed {
  type: LessonType;
  title: string;
  xpReward: number;
  estimatedMinutes?: number;
  blocks?: Block[];
  sourceReference?: string;
  reviewedBy?: string;
  videoKind?: VideoKind;
  youtubeVideoId?: string;
  attribution?: string;
  isOfflineCapable?: boolean;
  exercises?: QuestionSeed[];
}

export interface UnitSeed {
  title: string;
  lessons: LessonSeed[];
  /** Ujian Unit (checkpoint). Sengaja hanya diisi di unit genap. */
  quiz?: QuestionSeed[];
}

export interface LevelSeed {
  commodity: Commodity;
  code: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  order: number;
  mapX: number;
  mapY: number;
  shapeVariant: number;
  units: UnitSeed[];
  finalTest: QuestionSeed[];
}

// ---- block helpers ----
export const h = (text: string): Block => ({ type: 'HEADING', text });
export const p = (text: string): Block => ({ type: 'PARAGRAPH', text });
export const tip = (title: string, text: string): Block => ({
  type: 'CALLOUT',
  variant: 'TIP',
  title,
  text,
});
export const keliru = (title: string, text: string): Block => ({
  type: 'CALLOUT',
  variant: 'MISTAKE',
  title,
  text,
});

// ---- question helper: ask('...', ['A text','B text'], 1, 'kenapa') ----
export const ask = (
  prompt: string,
  choices: string[],
  correctIndex: number,
  explanation?: string,
): QuestionSeed => ({
  prompt,
  options: choices.map((text, i) => ({ key: KEYS[i], text })),
  correctAnswer: KEYS[correctIndex],
  explanation,
});

// ---- lesson helpers ----
export const card = (
  title: string,
  blocks: Block[],
  sourceReference: string,
  estimatedMinutes = 4,
  reviewedBy = 'Tim Kurikulum Tandur',
): LessonSeed => ({
  type: LessonType.CARD,
  title,
  xpReward: 10,
  estimatedMinutes,
  blocks,
  sourceReference,
  reviewedBy,
});

/**
 * Video selalu EMBED YouTube: kita tidak memiliki hak unggah ulang, jadi
 * ditonton di sumbernya lengkap dengan atribusi kanal. Konsekuensinya
 * isOfflineCapable=false -- Download Unit Bundle akan melewatinya.
 */
export const video = (
  title: string,
  youtubeVideoId: string,
  channel: string,
  estimatedMinutes = 8,
): LessonSeed => ({
  type: LessonType.VIDEO,
  title,
  xpReward: 15,
  estimatedMinutes,
  videoKind: VideoKind.EMBED,
  youtubeVideoId,
  attribution: `Sumber: ${channel} (YouTube)`,
  isOfflineCapable: false,
});

export const drill = (title: string, exercises: QuestionSeed[]): LessonSeed => ({
  type: LessonType.EXERCISE_MCQ,
  title,
  xpReward: 25,
  estimatedMinutes: 3,
  exercises,
});
