export type Phrase = { id: string; georgian: string; english: string };
export type DialogueLine = { speaker: string; georgian: string; english: string };

type ExerciseBase = { id: string; prompt: string; feedback: string };
export type ChoiceExercise = ExerciseBase & { kind: 'choice'; options: string[]; answer: string };
export type TextExercise = ExerciseBase & { kind: 'text'; answers: string[]; hint?: string };
export type OrderExercise = ExerciseBase & { kind: 'order'; tokens: string[]; answers: string[] };
export type OpenExercise = ExerciseBase & { kind: 'open'; reference: string; checklist: string[] };
export type Exercise = ChoiceExercise | TextExercise | OrderExercise | OpenExercise;
export type GrammarTopic = {
  id: string;
  title: string;
  summary: string;
  examples: { georgian: string; english: string; note: string }[];
  commonMistake: string;
  practice: Exercise[];
};
export type SpeakingPrompt = { prompt: string; reference: string; checklist: string[] };
export type Lesson = {
  id: string;
  title: string;
  georgianTitle: string;
  objective: string;
  summary: string;
  level: 'A1';
  minutes: number;
  sourceWeek: number;
  vocabulary: Phrase[];
  dialogue: DialogueLine[];
  grammar: GrammarTopic;
  practice: Exercise[];
  production: OpenExercise;
  conversationId: string;
  speaking: SpeakingPrompt;
  assessment: Exercise[];
  reviewTargets: string[];
  verification: 'needs_review';
};

export type ConversationResponse = {
  georgian: string;
  english: string;
  alternatives?: string[];
  feedback: string;
  nextId: string | null;
  achieved?: boolean;
};
export type ConversationNode = {
  id: string;
  georgian: string;
  english: string;
  responses: ConversationResponse[];
};
export type ConversationPath = {
  role: string;
  partner: string;
  startId: string;
  nodes: ConversationNode[];
};
export type Conversation = {
  id: string;
  title: string;
  georgianTitle: string;
  scenario: string;
  objective: string;
  lessonId: string;
  roles: [string, string];
  paths: [ConversationPath, ConversationPath];
  verification: 'needs_review';
};
export type ReadingPassage = {
  id: string;
  title: string;
  georgianTitle: string;
  lessonId: string;
  band: 'phrases' | 'short' | 'connected';
  georgian: string;
  english: string;
  glosses: Phrase[];
  questions: ChoiceExercise[];
  verification: 'needs_review';
};

export function phrases(id: string, rows: [string, string][]): Phrase[] {
  return rows.map(([georgian, english], index) => ({ id: `${id}-phrase-${index + 1}`, georgian, english }));
}

export function lines(rows: [string, string, string][]): DialogueLine[] {
  return rows.map(([speaker, georgian, english]) => ({ speaker, georgian, english }));
}
