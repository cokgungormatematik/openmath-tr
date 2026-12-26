export type Topic =
  | 'fractions'
  | 'ratio'
  | 'percent'
  | 'factors'
  | 'equations'
  | 'probability'
  | 'exponents'
  | 'geometry'
  | 'integers'
  | 'roots'
  | 'algebra'
  | 'inequalities'
  | 'triangles'
  | 'circles';

export type Difficulty = 1 | 2 | 3;
export type Grade = 5 | 6 | 7 | 8;
export type Language = 'tr' | 'en';
export type ChoiceLabel = 'A' | 'B' | 'C' | 'D';
export type WorksheetFormat = 'text' | 'markdown' | 'md' | 'html' | 'json';

export interface Fraction {
  n: number;
  d: number;
}

export interface Choice {
  label: ChoiceLabel;
  value: string;
  isCorrect: boolean;
}

export interface QuestionOptions {
  topic?: Topic;
  difficulty?: Difficulty;
  language?: Language;
  random?: () => number;
  includeChoices?: boolean;
}

export interface WorksheetOptions {
  grade?: Grade;
  count?: number;
  difficulty?: Difficulty;
  language?: Language;
  seed?: number;
  topic?: Topic;
  includeChoices?: boolean;
}

export interface Question {
  topic: Topic;
  label: string;
  difficulty: Difficulty;
  language: Language;
  prompt: string;
  answer: string;
  steps: string[];
  parameters: Record<string, number | boolean | string>;
  choices?: Choice[];
  correctChoice?: ChoiceLabel;
}

export interface AnswerCheckResult {
  correct: boolean;
  expected: string;
  received: string;
  normalized: string | null;
}

export interface TopicAccuracy {
  label: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface QuestionGradeResult extends AnswerCheckResult {
  index: number;
  topic: Topic;
  label: string;
  unanswered: boolean;
}

export interface WorksheetGrade {
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  byTopic: Record<string, TopicAccuracy>;
  results: QuestionGradeResult[];
}

export interface FormatWorksheetOptions {
  format?: WorksheetFormat;
  language?: Language;
  title?: string;
  includeAnswers?: boolean;
  includeSteps?: boolean;
  separateAnswerKey?: boolean;
  meta?: {
    grade?: Grade;
    difficulty?: Difficulty;
    seed?: number;
  };
}

export const topics: readonly Topic[];

export function gcd(a: number, b: number): number;
export function lcm(a: number, b: number): number;
export function fraction(n: number, d: number): Fraction;
export function formatFraction(value: Fraction): string;
export function parseRational(raw: string | number): Fraction | null;
export function seededRandom(seed?: number): () => number;
export function topicsForGrade(grade: Grade): Topic[];
export function topicLabel(topic: Topic, language?: Language): string;
export function generateQuestion(options?: QuestionOptions): Question;
export function generateWorksheet(options?: WorksheetOptions): Question[];
export function generateChoices(
  question: Question,
  random?: () => number
): { choices: Choice[]; correctChoice: ChoiceLabel };
export function checkAnswer(question: Question, userAnswer: string | number | null | undefined): AnswerCheckResult;
export function gradeWorksheet(
  questions: Question[],
  userAnswers?: Array<string | number | null | undefined> | Record<number, string | number | null | undefined>
): WorksheetGrade;
export function formatWorksheet(questions: Question[], options?: FormatWorksheetOptions): string;
