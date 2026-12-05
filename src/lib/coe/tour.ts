/** The words of the first-time tour. Coe Mini says the same words (only its screens about a page are its own), so change them in both. */
import type { UiName } from '@/ui/icons';

export const TOUR_CAN: [UiName, string, string][] = [
  ['sparkle', 'Answer anything', 'Homework, ideas, or whatever you’re stuck on.'],
  ['attach', 'Look at pictures and files', 'Add them with the + and ask me about them.'],
  ['sigma', 'Maths and science', 'Step by step, with a keyboard for equations.'],
  ['globe', 'Search the web', 'I look things up when you need today’s facts.'],
  ['code', 'Check your code', 'I find the mistake and show the fix.'],
  ['mic', 'Talk to me', 'Speak your question instead of typing it.'],
];
export const TOUR_CAN_H = 'Here’s what I can do.';
export const TOUR_CAN_P = 'Ask in your own words. There are no special commands.';
export const TOUR_UI_H = 'Here’s where things are.';
export const TOUR_UI: [string, string][] = [
  ['Your chats', 'They’re on the left. I keep every one, so you can carry on any time.'],
  ['The ⋯ menu', 'Settings, Study, Code check, Find and more.'],
  ['The box', 'Type and press Enter. Speak instead with the mic.'],
  ['The +', 'Adds a picture, a file, a link, a drawing or a sound.'],
  ['The bar', 'Shows today’s tokens. A short message costs very few.'],
];
export const TOUR_STUDY_H = 'Quizzes and flashcards.';
export const TOUR_STUDY_PTS = ['Ask me for a quiz or flashcards on any topic, or from something you add.', 'I mark your answers and show why.', 'Study keeps your decks and shows what’s due.'];
export const TOUR_TRY_STUDY = 'Your turn. Tap the card, then pick an answer. They work just like in a chat.';
export const TOUR_AGAIN = 'Want to see this again? Enter setup in Settings, under Profile, brings it back.';

/** What the + offers in the little chat window (the same list as the real one). */
export const TOUR_PLUS: [UiName, string, string][] = [
  ['attach', 'Add a file', 'Pictures, PDF, Word, sound, video'],
  ['link', 'Add a link', 'A page for me to read'],
  ['camera', 'Take a picture', 'Use the camera'],
  ['sketch', 'Sketch', 'Draw it for me'],
  ['wave', 'Sound lab', 'Tempo, key, instruments, noises'],
  ['sigma', 'Maths keyboard', 'Equations and chemistry'],
];
/** Examples that type themselves into the box on the "what I can do" screen. kind: a file chip, or the mic waves first. */
export const TOUR_ASK: [string, '' | 'file' | 'mic'][] = [
  ['Why is the sky blue?', ''], ['What does this say?', 'file'], ['Solve 2x + 3 = 11', ''], ['Who won the match last night?', ''], ['Why does my loop never stop?', ''], ['How do volcanoes work?', 'mic'],
];
export const TOUR_CARDS = JSON.stringify({ title: 'Fractions', cards: [
  { front: '3/4 + 1/8', back: '7/8' },
  { front: 'What is a numerator?', back: 'The top number. It says how many parts you have.' },
  { front: 'Simplify 6/8', back: '3/4' },
] });
export const TOUR_QUIZ = JSON.stringify({ title: 'Fractions', questions: [
  { q: 'What is 3/4 + 1/8?', options: ['4/12', '7/8', '1 1/8'], answer: 1, why: '3/4 is 6/8, and 6/8 + 1/8 = 7/8.' },
  { q: 'Which fraction is biggest?', options: ['1/2', '3/4', '2/3'], answer: 1, why: '3/4 is 0.75, so it beats 2/3 and 1/2.' },
  { q: 'What is half of 3/4?', options: ['3/8', '1/4', '3/2'], answer: 0, why: 'Half of 3/4 is 3/4 ÷ 2, which is 3/8.' },
] });
