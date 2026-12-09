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
/** The real controls, one row each: its icon, its name, and what it does and where it is. Read from the top, nothing to tap. */
export const TOUR_UI: { icon: 'send' | 'plus' | 'chat' | 'more'; name: string; text: string }[] = [
  { icon: 'send', name: 'The box', text: 'It’s at the bottom. Type and press Enter, or speak instead with the mic.' },
  { icon: 'plus', name: 'The +', text: 'It’s in the box. It adds a picture, a file, a link, a drawing or a sound.' },
  { icon: 'chat', name: 'Your chats', text: 'They’re on the left, and I keep every one. A bar under them shows today’s tokens.' },
  { icon: 'more', name: 'The ⋯ menu', text: 'It’s at the top, beside the chat’s name. Settings, Study, Code check, Find and more.' },
];
export const TOUR_QUIZ_H = 'Quizzes.';
export const TOUR_QUIZ_LEDE = 'Ask me for a quiz on any topic. I tell you straight away if you’re right, and why.';
export const TOUR_QUIZ_PTS = ['Ask me for a quiz on any topic, or from something you add.', 'I tell you straight away if you’re right, and why.', 'You can save a quiz to Study and do it again later.'];
export const TOUR_QUIZ_TRY = 'Your turn. Pick an answer. It works just like in a chat.';
export const TOUR_CARD_H = 'Flashcards.';
export const TOUR_CARD_LEDE = 'Ask me for flashcards on any topic. Tap a card to flip it, then say if you knew it.';
export const TOUR_CARD_PTS = ['Ask me for flashcards on any topic, or from something you add.', 'Tap a card to flip it, and say if you knew it.', 'Study keeps your decks and shows what’s due.'];
export const TOUR_CARD_TRY = 'Your turn. Tap the card to flip it, then say if you knew it.';
export const TOUR_AGAIN = 'Want to see this again? Enter setup in Settings, under Profile, brings it back.';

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
