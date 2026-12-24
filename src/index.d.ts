export type Topic =
  | 'fractions'
  | 'ratio'
  | 'percent'
  | 'factors'
  | 'equations'
  | 'probability'
  | 'exponents'
  | 'geometry';

export type Difficulty = 1 | 2 | 3;
export type Grade = 5 | 6 | 7 | 8;
export type Language = 'tr' | 'en';

export interface Fraction {
  n: number;
  d: number;
}

export interface QuestionOptions {
  topic?: Topic;
  difficulty?: Difficulty;
  language?: Language;
  random?: () => number;
}

export interface WorksheetOptions {
  grade?: Grade;
  count?: number;
  difficulty?: Difficulty;
  language?: Language;
  seed?: number;
  topic?: Topic;
}

export interface Question {
  topic: Topic;
  label: string;
  difficulty: Difficulty;
  language: Language;
  prompt: string;
  answer: string;
  steps: string[];
  parameters: Record<string, number | boolean>;
}

export const topics: readonly Topic[];

export function gcd(a: number, b: number): number;
export function lcm(a: number, b: number): number;
export function fraction(n: number, d: number): Fraction;
export function formatFraction(value: Fraction): string;
export function seededRandom(seed?: number): () => number;
export function topicsForGrade(grade: Grade): Topic[];
export function generateQuestion(options?: QuestionOptions): Question;
export function generateWorksheet(options?: WorksheetOptions): Question[];
