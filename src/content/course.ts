import { lessons } from './lessons.ts';

export { lessons };
export { readingPassages } from './readings.ts';
export { conversations } from './conversations.ts';
export type {
  ChoiceExercise, Conversation, ConversationNode, ConversationPath, ConversationResponse,
  DialogueLine, Exercise, GrammarTopic, Lesson, OpenExercise, OrderExercise, Phrase,
  ReadingPassage, SpeakingPrompt, TextExercise,
} from './courseTypes.ts';

export const grammarTopics = lessons.map((lesson) => lesson.grammar);
export const courseVerification = 'Authored course content · Native-speaker review pending';
