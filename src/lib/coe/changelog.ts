/** The version of Coe, and what changed. The number reads year, day, month, then a letter: b-2026.12.11.f is the 6th version of 2026, put out on 12 November.
 *  The b- means Beta. The letter counts the versions put out in the whole YEAR (not the day) and starts again at a each 1 January:
 *  a to z, then za to zz, then zza to zzz, then zzza and so on (each z in front adds another 26).
 *  Coe Mini uses the same number and the same list. Browsers only allow numbers in an extension's version, so Coe Mini's manifest says 2026.11.12.6
 *  (year, month, day, and the letter counted as a number, which always goes up) and shows the name above as its version name.
 *  Coe is also told this list (see prompts.ts), so it can answer "what is new?" and "what can you do now?". Add the newest version at the top. */
export const COE_VERSION = 'RC-2026.17.12.ZI';
export const COE_DATE = '17 December 2026';
export const COE_BETA = true;

/** 1 is a, 26 is z, 27 is za, 52 is zz, 53 is zza: each extra z in front is another 26. */
export const versionLetter = (n: number): string => { const k = Math.max(1, Math.floor(n)) - 1; return 'z'.repeat(Math.floor(k / 26)) + String.fromCharCode(97 + (k % 26)); };
/** The other way: a is 1, z is 26, za is 27. Returns 0 for anything that is not a version letter. */
export const versionLetterNo = (s: string): number => { const m = /^(z*)([a-z])$/.exec(s); return m ? m[1].length * 26 + (m[2].charCodeAt(0) - 96) : 0; };
/** The name people see: b-2026.11.11.d (day first, then month, no leading zeros). */
export const versionName = (year: number, month: number, day: number, n: number, beta = true): string => `${beta ? 'b-' : ''}${year}.${day}.${month}.${versionLetter(n)}`;
/** Takes a name apart again. Anything that is not one of ours gives null. */
export function parseVersion(v: string): { beta: boolean; rc: boolean; year: number; day: number; month: number; letter: string; n: number } | null {
  const m = /^(b-|RC-)?(\d{4})\.(\d{1,2})\.(\d{1,2})\.([a-zA-Z]+)$/.exec(String(v || '').trim()); if (!m) return null;
  const n = versionLetterNo(m[5].toLowerCase()); return n ? { beta: m[1] === 'b-', rc: m[1] === 'RC-', year: Number(m[2]), day: Number(m[3]), month: Number(m[4]), letter: m[5], n } : null;
}
/** The number the browser keeps for Coe Mini: year, month, day, letter number. It only ever goes up. */
export const manifestVersion = (v: string): string | null => { const p = parseVersion(v); return p ? `${p.year}.${p.month}.${p.day}.${p.n}` : null; };

export type Where = 'both' | 'web' | 'mini';
export interface Change { where: Where; text: string }
export interface Release { v: string; date: string; items: Change[]; before: string[] }

export const RELEASES: Release[] = [
  {
    v: COE_VERSION, date: COE_DATE,
    items: [
      { where: 'mini', text: 'The scanning animation now plays while I scan the page, not after. The words fly into Coe Mini while I read the questions, a round that has started always finishes, it hides for a moment whenever I take a screenshot and then carries on, and it does not start again once I begin working the answers out.' },
    ], before: ['The scanning animation only started once the scan was over, while I was working the answers out, and a screenshot cut it off in the middle.'],
  },
  {
    v: 'RC-2026.15.12.ZH', date: '15 December 2026',
    items: [
      { where: 'both', text: 'When a question has more than one box to fill in (a) and b), or box 1 and box 2), the answer shows each box on its own line with its own small Copy button, and each button copies only that box. An answer you click (multiple choice, a choice from a list) has no Copy, because there is nothing to paste.' },
      { where: 'both', text: 'A table question, like Complete the table to show which model each statement describes, with a tick box in every cell, is now read as one question (it used to be read as nine) and I draw the answer as a table with a tick in each right cell. In Coe Mini, on an ordinary page, Put the answers in the page ticks the boxes and can put them back; on a school site I only show you where the ticks go.' },
      { where: 'both', text: 'The number of a question that is done and right shows how many goes it took: PMC green for the first try, PMC gold (the yellow) for the second, PMC red for three or more. On a yellow or red one there is a Learn this button: I explain the idea, name the usual slip, show a worked example, then give you a short quiz and two flashcards.' },
      { where: 'mini', text: 'While I work the questions out there is one spinning star, not two, and it no longer starts over each time I move on to the next question.' },
      { where: 'mini', text: 'There is a scanning animation on the page while I scan it, and it stops once I start working the answers out. In Settings, under Look, Scanning animation has three choices: Letters (the words of the question fly into Coe Mini, then fade back where they were), Scan line (a line sweeps down the page) and Off. It hides while I take a screenshot and carries on after, so it never gets into one.' },
      { where: 'mini', text: 'The messages I put on the page (I am working, and I am on a different tab) are redone in the Coe Mini look, with the black bar, the green shadow and your colours from Settings.' },
      { where: 'both', text: 'I only use PMC fonts, and when I write (PMC) the PMC logo shows in its place.' },
      { where: 'web', text: 'The box round your message now matches the message, whether it is one word, a long link or a whole page, and it always sits against the right edge. The typing box also keeps up when the window gets narrower or wider, so it no longer stays too short.' },
      { where: 'both', text: 'I now use text effects in every reply, short ones too: the key word, number or result is highlighted or underlined, with a colour when it helps, and one bigger moving effect when there is a final result or a warning. Turn Headings and emphasis off in Settings (Coe) if you want plain text.' },
      { where: 'both', text: 'I start with the answer. No more lead-ins like Here is a short answer, Sure, Of course or Great question, and I do not repeat your question back.' },
    ], before: ['A question with two boxes had one Copy button for both, and a table question was read as a row of separate questions.', 'Every finished question was the same green, whether it took one try or four.', 'Two stars spun while I worked, and the spinning started over on each new question.', 'Nothing moved on the page while I worked, and the messages on the page did not look like Coe Mini.', 'A few places used other fonts, and (PMC) was only the letters.', 'Short replies came without any highlighting, and some began with a lead-in sentence before the answer.', 'On the website the box round a long message could sit away from the right edge, and the typing box could stay too short after the window changed width.'],
  },
  {
    v: 'RC-2026.14.12.ZG', date: '14 December 2026',
    items: [
      { where: 'mini', text: 'Match and drag questions (match each word to its definition, sort, put in order) no longer start over while you work on them. Every pairing you make changes the page, and I used to take that for a new question and work it out again. Now I only read it again when the words on the page really are a different question, or when the page itself says it is a new version. This is the same in Sparx Maths and Sparx Science.' },
      { where: 'mini', text: 'A picture changing on its own (a line drawn, a tile moved) is no longer taken for a new version of a Sparx question. I wait for the page to say so.' },
      { where: 'mini', text: 'The message in the middle of the page while I am reading the questions has a friendlier look, with emojis, in the Coe Mini style.' },
      { where: 'mini', text: 'If you are on another tab while I am working, a gold card appears in the bottom left of the page you are looking at (not in Coe Mini), with a sound, and its Go back button takes you to the tab I am working on. It goes away by itself when you are back.' },
    ], before: ['Pairing a word with its definition in a match question could make me work the question out again.', 'The warning that I was working on another tab only showed inside Coe Mini, where it was easy to miss, and made no sound.'],
  },
  {
    v: 'RC-2026.14.12.ZF', date: '14 December 2026',
    items: [
      { where: 'mini', text: 'When Sparx says “This is a new version of the question”, I now treat it as a new question and read it again, even when the words are exactly the same and only the numbers in the picture have changed. Before, I could keep the old picture and the old answer, so my answer was for a question that was no longer there.' },
      { where: 'mini', text: 'When you press Wrong, I always give a real answer. If I check again and still get the same one, I say so and say what to look at (decimal places, units, a calculator in degrees) instead of replying with a sentence about the marking. A reply that is only a request or an excuse (close the pop-up, send another screenshot) is never shown as an answer any more.' },
      { where: 'mini', text: 'While I am reading the questions on a page, a click on the page is held back and a message in the middle of the page says I am working and that Cancel in Coe Mini stops me. There is a Cancel button on the progress card and on the first message while I read, and it stops me at once.' },
      { where: 'mini', text: 'If a pop-up opens over a question while I am reading (a help video, a tip), I close it with its own Close button and look at the question again, so it is never answered with the pop-up in the way.' },
      { where: 'mini', text: 'If part of a question is hidden or cut off, I ask you on that question’s card (I need your help), you type what it says, and I carry on with just that question. The other questions and the answers already on the panel are not touched.' },
      { where: 'mini', text: 'Sparx flashcards, in Maths and in Science, keep every card in the page and show one at a time. I now read the whole deck from the page and give an answer for every card, not only the one on the screen. The cards that are hidden have no screenshot, so for those I work from their words, and I ask you if a picture is needed.' },
      { where: 'both', text: 'A multiple-choice answer always shows its letter in a box (A, B, C), also when it is a single choice, and a lone lettered choice copies without its letter. Numbers, units and symbols in an answer are always drawn in the maths font, also in Sparx Science, where Copy still gives the plain words that the site accepts.' },
      { where: 'mini', text: 'When you move between pages, the cards on the home screen fade in and glide into place: a card that is new (like Answer the questions on a homework page) fades in, and the ones around it move out of its way, instead of everything popping in at once. With Animations off, nothing moves.' },
      { where: 'both', text: 'If you ask about Phoenix, or who made me, I tell you who he is and where to find his work (PMC Studios and its sites), and I go all out in praising him, using only things that are true: he made PMC Studios and me, he is proud of both, and he is working on his vinyl collection. I keep his private life private.' },
    ], before: ['A new version of a Sparx question (new numbers, same words) could be read as the old one, and Wrong could answer with a sentence about the marking.', 'Clicking the page while I was reading the questions could confuse me, there was no Cancel button for a reading, and a pop-up could end up as the answer.', 'A part of a question I could not see ended as a failed card. Flashcard decks were read one card at a time, if at all.', 'A single choice had no letter box, plain numbers sometimes came in the maths font and sometimes did not, and Sparx Science answers never did.', 'The home cards popped in all at once when you changed page.'],
  },
  {
    v: 'RC-2026.9.12.ZE', date: '9 December 2026',
    items: [
      { where: 'both', text: 'Setup and the tour now begin by themselves the first time you open me. They are one long page that scrolls smoothly: one question or one idea at a time, in big writing, with a bar to jump between parts and Skip always in view. Signing in (or carrying on as a guest) is the first part of it, so there is one sign-in screen, not two. If you skip setup you still get the tour, and you can skip that too. I ask each question once.' },
      { where: 'both', text: 'The first stop of the tour, where things are, is now a short labelled list with an icon for each: the box, the +, your chats and the ⋯ menu (in Coe Mini, the gold button too). It was a small picture with pins that were hard to read.' },
      { where: 'both', text: 'However I am set to talk, and whatever standing instructions you give me, I keep to a few things. I write the way a person talks, with no empty openers or flattery. I work out what you are really after and say why a suggestion works. I name the strongest case against my own advice, and I say plainly when I am not sure. If a request is unclear I ask one or two short questions (never more than two), or I answer and say what I assumed. Each working style bends these to its own job.' },
      { where: 'both', text: 'Before you set a picture, your account shows the PMC default picture, not a letter or a question mark. If the PMC ID page cannot open, the sign-in screen says so and what to try, instead of just failing.' },
      { where: 'mini', text: 'When you press Answer the questions, I check first that I can see pictures. If screenshots are not allowed yet, or I have not been let onto the site, I ask there and then (Allow screenshots, or Read the text only) before I start, so I do not guess at graphs and diagrams I cannot see. Read the text only is remembered for that site while the panel stays open.' },
      { where: 'mini', text: 'Read again is bigger, with the redo arrow from the PMC icons, and it has a line to itself. Explain this page, Summarise and Look at the screen sit together on the line under it, all the same size, even on the narrowest panel. The button for your chats in the bottom bar is a chat icon, so it is clear what it opens.' },
    ], before: ['Setup, the tour and signing in could come at different times and on two different screens, in small, crowded writing.', 'The where-things-are stop was a drawing with pins. Answering questions on a page could start without any warning that I could not see its pictures.', 'Read again was a small button without an icon, and the chats button in Coe Mini did not look like a chat.'],
  },
  {
    v: 'RC-2026.9.12.ZD', date: '9 December 2026',
    items: [
      { where: 'both', text: 'When something goes wrong, the title is now the biggest text in the message, the whole sentence sits under it, and the button comes after. On a phone the button is under the sentence. The tops of the screens (the title of a chat, of Code check) are one step bigger too, so you can see at once where you are.' },
      { where: 'web', text: 'The introduction on Code check reads in a normal column again. It had been squeezed into one word per line. Chat names and the search box in the side list are the same size as the words in the chat.' },
      { where: 'mini', text: 'Coe Mini\u2019s buttons now come in the same three sizes as Coe\u2019s, with the same frame and lift, and the gold ones have the green lift. Titles, the \u22EF icon, the spacing between a label and its box and the thickness of every icon match Coe too.' },
      { where: 'mini', text: 'If you take a page to a different set of questions while I am still working on the old one, I stop the old set and read the new one. Before, I could finish the old set first, or put the new question into the old row of tabs.' },
    ], before: ['An error put its sentence beside the button, and the Code check introduction could be squeezed into a column one word wide.', 'Some of Coe Mini\u2019s buttons, titles and icons were a different size or thickness from Coe\u2019s.', 'Moving a page to a different set of questions in the middle of a job could mix the two sets in one row of tabs.'],
  },
  {
    v: 'RC-2026.9.12.ZC', date: '9 December 2026',
    items: [
      { where: 'both', text: 'The gift reveal is new. The box is drawn bigger on big screens, it drops, shakes and pops, and the card with your tokens comes out of the box. The Awesome button is there after about two seconds, not four. When it closes, the line with your tokens blinks once so you can see where they went.' },
      { where: 'both', text: 'The gift reveal works with a keyboard: focus moves into it, Tab stays inside it, and Esc or Skip closes it. If Animations is Off, or your device asks for reduced motion, there is no box to open and the banner just says what you got.' },
      { where: 'both', text: 'Emoji are back in my messages and titles, because they are friendly. Exclamation marks stay out.' },
    ], before: ['The gift card appeared out of nowhere after about four seconds, and Tab went to the page behind it.', 'My messages had no emoji.'],
  },
  {
    v: 'RC-2026.9.12.ZB', date: '9 December 2026',
    items: [
      { where: 'both', text: 'When something goes wrong, the message now always shows its whole explanation under the title, with the button beside it. Before, the sentence was cut short or hidden until you tapped it. Every message is framed in black like the rest of Coe.' },
      { where: 'both', text: 'Every screen was checked for how it reads, how it is spaced and whether it matches the others. Titles, buttons, menus and spacing now look the same in Coe and in Coe Mini, and pressing Tab shows one clear lift on whatever you are on.' },
      { where: 'web', text: 'About, Privacy, Plans and Share use the same header and spacing as the rest of Coe. Buttons on a phone are at least 34 pixels tall, so they are easier to press. Bold in my answers is a gold underline, because the PMC font has no bold.' },
      { where: 'both', text: 'Coe\u2019s own words no longer use emoji or exclamation marks.' },
    ], before: ['An error could show only half its sentence, or none of it on a phone.', 'Some screens spaced things differently from others, and the buttons on a phone were small.', 'Some of Coe\u2019s own words used emoji and exclamation marks.'],
  },
  {
    v: 'RC-2026.5.12.ZA', date: '5 December 2026',
    items: [
      { where: 'both', text: 'The first-time tour is new, on Coe and on Coe Mini. Its first screen points at the real screen (your chats, the \u22EF menu, the box, the + and the bar) instead of showing a picture, and quizzes and flashcards each have a screen of their own, where you can try them.' },
      { where: 'mini', text: 'Coe Mini\u2019s tour now has a real practice page with ten questions. You answer the first five. When I see you have, I take it from here and fill in the other five with my cursor. Then you give me a job and watch me do it.' },
      { where: 'mini', text: 'Setup and the tour now always show for a new Coe Mini account, even when it is connected to Coe, and the Start chatting button at the end always works. The age question no longer has Under 13.' },
      { where: 'mini', text: 'Ask why your code does not work on a page that has code (CodePen, Scratch and other editors) and I read the page\u2019s code myself and fix it. I no longer say there is no code. Scratch is a best effort: I read its blocks as best I can.' },
      { where: 'both', text: 'Working out questions and doing jobs in Coe Mini is open to everyone, with or without an account: 150 steps a day on Free or signed out, and no daily count on Pro (only its tokens). Free accounts can no longer pick Deep as their speed.' },
      { where: 'mini', text: 'Your Coe Mini chats and settings (speed, colours, About you, answering by itself and the rest) are kept on your account, not on this browser. Sign in somewhere else and they are there. Sign in as a different account and you start fresh with that account\u2019s own settings, or the defaults if it is new.' },
      { where: 'both', text: 'When you connect Coe Mini to Coe it now uses Coe\u2019s theme, instead of swapping it for Coe Mini\u2019s plain green.' },
      { where: 'both', text: 'I no longer get confused about who is who. I do not mix you up with the person who made me, and I no longer tell you that you prefer something that was really one of my own instructions.' },
      { where: 'mini', text: 'On Sparx Science and Maths, when only one question changes I read just that one again, instead of starting the whole page over.' },
      { where: 'web', text: 'There is a new privacy page, written in plain words. Pro now has 12,500,000 tokens a day (it was 15,000,000).' },
    ], before: ['The first tour screen was a picture of a chat, not the real one.', 'Quizzes and flashcards were squeezed onto one tour screen.', 'A new Coe Mini account skipped setup and the tour whenever it was connected to Coe.', 'On a page with code I sometimes said there was no code to look at.', 'Signing in as a different account could show the first person\u2019s settings and chats.', 'Signed out on a different account, I mixed you up with the person who made me.', 'Connecting Coe Mini replaced Coe\u2019s theme with Coe Mini\u2019s green.'],
  },
  {
    v: 'RC-2026.5.12.Z', date: '5 December 2026',
    items: [
      { where: 'mini', text: 'The wrong-answer note no longer adds the site\u2019s own Menu button to what you put. It used to read that button as part of your answer, so you saw things like \u201C61.7, Menu\u201D.' },
      { where: 'mini', text: 'If you press Try again very quickly after the page says Incorrect, Coe Mini still notices that you got it wrong. It now spots the moment the page says so, instead of only looking while the message is still on the screen.' },
    ], before: ['The note could read \u201C61.7, Menu\u201D, because the site\u2019s Menu button was counted as part of the answer you put.', 'Pressing Try again quickly hid the Incorrect message before Coe Mini looked, so it never knew the answer was wrong.'],
  },
  {
    v: 'RC-2026.5.12.Y', date: '5 December 2026',
    items: [
      { where: 'mini', text: 'A new set of questions is now picked up by itself, even when the row of tabs looks the same every time (1 2 3 4) or the last set was left unfinished. Coe Mini also looks at the question number in the heading, such as 5A then 6A, not only at the tabs and ticks.' },
      { where: 'mini', text: 'Questions are worked out all at once. One hiccup from the server now only delays that one question for half a second. It no longer slows every question after it down to one at a time.' },
      { where: 'mini', text: 'Quicker on big pages. On a tall page Coe Mini now takes one screenshot of the question, not up to three with the page scrolling about, when the answer box is on the first screen. It also checks a slow page less often, so the page itself keeps up.' },
      { where: 'mini', text: 'Coe Mini works out the question you are on first, then reads the other tabs. It waits while you are typing or pressing things, so it never switches tabs under your hands or wipes half an answer.' },
      { where: 'mini', text: 'A sign-in page, like Google\u2019s, is now recognised on every site. Pressing Answer the questions there says it is a sign-in page, and nothing is answered.' },
    ], before: ['A new set was missed when the tabs said 1 2 3 4 each time, or when the last set was left unfinished.', 'After one hiccup from the server, every later question was worked out one at a time.', 'A tall page was scrolled and screenshotted up to three times for each question.', 'Coe Mini pressed the other tabs while you were typing an answer, and part of what you typed could be lost.', 'Answer the questions on a sign-in page outside a school site tried to answer a question that was not there.'],
  },
  {
    v: 'RC-2026.5.12.X', date: '5 December 2026',
    items: [
      { where: 'mini', text: 'Coe Mini now reads a new set of questions by itself. When the question numbers or the ticks show a new set, it reads that set and answers it. It still does not read again just because you answered one or moved to the next page.' },
      { where: 'mini', text: 'Reading the questions off the page is about twice as quick, and Coe Mini notices sooner that an answer was right. How long the answer itself takes to work out is the same.' },
      { where: 'mini', text: 'When a question has several parts and only one is marked wrong, the note names that part (for example Answer c) and says what you put there and what I got. It no longer blames the first answer, and it works for drop-down answers too.' },
      { where: 'mini', text: 'The wrong-answer note has new wording. It says what you put and what I got, and the line \u201CHave another look and you\u2019re sorted\u201D is gone.' },
    ], before: ['A new set of questions was only partly read, so some old answers stayed on the panel.', 'Reading a set and noticing a right answer took a few seconds longer than it needed to.', 'On a question with several parts, the note could blame the wrong part, for example the first answer when the drop-down was the one marked wrong.', 'The wrong-answer note ended with a line telling you to have another look.'],
  },
  {
    v: 'RC-2026.5.12.W', date: '5 December 2026',
    items: [
      { where: 'both', text: 'The square rings are gone from the gift reveal. When the box pops, only the ripple of little dots spreads out.' },
    ], before: ['The gift reveal had square rings as well as the dot ripple.'],
  },
  {
    v: 'RC-2026.5.12.V', date: '5 December 2026',
    items: [
      { where: 'both', text: 'The gift reveal is much smoother. The box, the lid, the confetti and the counting number all move without stuttering, and a ripple of little dots spreads out from the box.' },
      { where: 'both', text: 'A gift now waits for you instead of popping open on its own. The banner shows a shut gift box with an Open your gift button, and the reveal plays when you press it.' },
      { where: 'both', text: 'If you paste maths written as function calls, like Power[e,3Sum[\u2026]], it now shows in the maths font. Press it to copy what you pasted.' },
      { where: 'web', text: 'The maths tool reads that function-call writing too, and works out the number. If it cannot read something, Coe no longer says it has no maths tool.' },
      { where: 'both', text: 'Chat names say what the chat is about in plain words, and a pasted equation is called a maths question, not its first symbols.' },
      { where: 'both', text: 'Coe no longer starts an answer with a line that only says an answer is coming, like \u201CHere is a short answer\u201D. It starts with the answer.' },
      { where: 'both', text: 'A message that is only maths is treated as a question to answer, and Coe works it out itself. It uses the maths tool for hard ones and code only for what the maths tool cannot do.' },
      { where: 'both', text: 'Coe knows its / commands now (/quiz, /flashcards, /graph and the rest), what each one does, and that \u201C/flashcards cats\u201D means make flash cards on cats. A word with a / that is not a command gets a friendly note and a real one to try.' },
    ], before: ['The gift reveal stuttered, and it popped open the moment you looked.', 'Pasted maths written as function calls stayed as plain text.', 'Coe sometimes said it had no maths tool and then solved the question anyway.', 'Some chat names were just the first symbols of the message.', 'Some answers began with a line that only said an answer was coming.', 'Coe did not know the / commands the message box offers.'],
  },
  {
    v: 'RC-2026.5.12.U', date: '5 December 2026',
    items: [
      { where: 'both', text: 'Coe now talks about itself as \u201cI\u201d and \u201cme\u201d, in a friendlier way. Error messages are kinder and clearer about what to do next, and their titles can have an emoji.' },
      { where: 'mini', text: 'When you enter a wrong answer by accident, Coe Mini shows a bigger, friendlier note (\u201COops, small slip!\u201D), says what you put and what it got, and does not tell you to press Wrong when it can see what you entered. The note goes away once the right answer is in.' },
      { where: 'mini', text: 'Coe Mini no longer reads a sign-in page or the front page of a homework site (home, dashboard) by itself. Press Find the questions if you want it to look.' },
      { where: 'mini', text: 'If a video-help or similar pop-up is in the way of a question, Coe Mini closes it with its own cursor. It never closes cookie boxes, \u201Care you sure\u201D boxes or pop-ups that ask you something.' },
      { where: 'mini', text: 'Jobs: you can add more steps to a job while it is running, and after it has finished, stopped or failed.' },
      { where: 'mini', text: 'Sparx Science, and every other site Coe Mini answers on: after the questions are read, answering one no longer makes Coe Mini read them all again. A new set is still read.' },
      { where: 'mini', text: 'Sparx Science answers use only letters, numbers, spaces and ordinary punctuation. Signs like = and \u00D7 are written as words.' },
      { where: 'mini', text: 'The bar at the bottom of Coe Mini shows your PMC ID name, not your email.' },
      { where: 'both', text: 'Setup now ends with a short first-time tour: where things are, what Coe can do, and quizzes and flashcards that work like the real ones. Coe Mini adds asking about a page and giving a job. Run it again from Profile.' },
      { where: 'mini', text: 'On Coe Mini’s tour, Try it opens a practice page on the website in a new tab by itself. Dots gather round the one button to press, and Back to the tour carries on where you were.' },
      { where: 'both', text: 'Gifts come in three kinds: a one-time amount, extra tokens every day until a date, or no limit (∞) until a date. A one-time gift stays until it is used, so what is left is still there tomorrow and does not reset with your daily tokens.' },
      { where: 'both', text: 'Your Usage tab now lists your gifts and how much of a one-time gift is left. A gift arrives with a short reveal that you can skip, or switch off in Settings under Gift animation.' },
      { where: 'both', text: 'Tokens are counted more honestly: a message costs what is new in it plus what comes back, so a short “hi” costs a few tokens. The daily limits are 500,000 Anonymous, 2,000,000 Free and 15,000,000 Pro, with more searches, pictures, voice, redos and checks. ∞ lifts every limit.' },
      { where: 'both', text: 'A little extra time once you reach the daily limit (10%, never under 20,000 tokens), so a job can finish and you can make last changes.' },
      { where: 'mini', text: 'The + opens a menu: add a file, add a link, the maths keyboard and, on a page, a job, look at the screen, highlight key points and explain a selection.' },
      { where: 'both', text: 'Add a link in the + menu starts a message with “Read this link:”. Any link you give is read with web search before the answer.' },
      { where: 'mini', text: 'Type what you want done on the page, like “press the buy button”, and Coe Mini does it as a job after you say yes. Questions and writing stay a normal chat.' },
      { where: 'mini', text: 'The spinning logo no longer makes the page jump, and the buttons in setup stay in view on long screens.' },
    ], before: ['Coe Mini read sign-in pages and the front pages of homework sites by itself, and left video pop-ups sitting over the questions.', 'On Sparx Science, answering one question made Coe Mini read the whole set again, and answers could contain signs like = and \u00D7.', 'You could not add steps to a job once it had started, and the bottom bar of Coe Mini showed your email instead of your PMC ID name.', 'Error messages and notes were short and a bit blunt, and Coe sometimes spoke about itself as \u201CCoe\u201D.', 'A simple \u201Chi\u201D could cost thousands of tokens, a gift could not be told apart from your daily tokens, and the + only added a file.'],
  },
  {
    v: 'RC-2026.4.12.T', date: '4 December 2026',
    items: [
      { where: 'both', text: 'Coe no longer starts an answer and then writes it again from scratch. It checks quietly, and only the big Deep Work jobs are held back to be checked. Everything else is written once.' },
      { where: 'both', text: 'Maths is always drawn in the maths font now, even a short one like x squared, and even when the AI forgets to wrap it properly.' },
      { where: 'both', text: 'Coe renames a chat by itself when it has moved on to something new. It does it at most twice, and it never changes a name you typed yourself. Coe Mini does the same.' },
      { where: 'both', text: 'Every answer that says something now gets one light touch, such as a highlighted key word or a box for the one thing to remember. The big moving effects are saved for results and warnings. Coe Mini does this too.' },
      { where: 'both', text: 'More web searches and pictures a day (Free 12 searches and 8 pictures, Pro 400 and 120) and more free redos (15 on Free, 60 on Pro). The daily token limits cannot be set lower than 500,000, 1,000,000 and 4,000,000.' },
      { where: 'both', text: 'The owner can type any amount when gifting tokens, up to 1,000,000,000, or pick No limit. The spinning Coe star keeps its shadow still while it turns.' },
      { where: 'mini', text: 'A question with several parts, like filling in the gaps and then saying what was proved, gets an answer for every part, and Coe Mini asks once more if one is left out.' },
      { where: 'mini', text: 'When the page marks an answer wrong, Coe Mini works out whose answer it was. If you entered the same as Coe, it works the question out again for free (up to twice). If you entered something different, it says so and does not redo.' },
      { where: 'mini', text: 'When the page gives a new question in the same place, Coe Mini reads it again and answers the new one. A bookwork check is left to you, and Coe Mini says so.' },
      { where: 'mini', text: 'The chips above the message box all stay on the screen, older replies no longer play their writing animation again, and the Coe cursor comes back if the page removes it or a pop-up covers it.' },
    ], before: ['Coe sometimes started writing an answer, stopped and rewrote it from scratch.', 'Some maths showed as plain text, and some of it was missing the maths font.', 'Chats kept the name from their first words, and nothing ever gave them a better one.', 'Coe Mini\'s chips ran off the screen, and a wrong answer on the page was never looked at.'],
  },
  {
    v: 'b-2026.3.12.s', date: '3 December 2026',
    items: [
      { where: 'mini', text: 'Sparx Maths: Coe Mini now goes through the question tabs (5A, 5B, 5C and on), uses the site\'s own names for them, and skips the ones the page already shows as done. That works on Sparx Science too.' },
      { where: 'mini', text: 'Questions that scroll inside their own box are read from top to bottom, and a question with gaps is answered gap by gap, each from its own box of options, so no part is left out.' },
      { where: 'mini', text: 'Going to the next or the last question of a set no longer reads the whole set again, and reading each question starts a little sooner.' },
      { where: 'both', text: 'Coe is for people aged 13 and over. The privacy page now names every service that gets data, and Coe Mini says on its first screen that page text goes to the AI.' },
    ], before: ['Sparx Maths showed one question, not the whole set, because Coe Mini did not recognise tabs named 5A, 5B and 5C.', 'A question that scrolled inside its own box was only read as far as the first screen, and a question with gaps got one answer for all of them.', 'Moving to another question of the same set made Coe Mini read the whole set again, and questions the page already showed as done were read and answered again.'],
  },
  {
    v: 'b-2026.3.12.r', date: '3 December 2026',
    items: [
      { where: 'both', text: 'Signing in to Coe, Coe Mini or any PMC site always opens the PMC ID account chooser first, so you can pick an account, sign in or create a new one. Coe now shows the name you set in PMC ID, not your email.' },
      { where: 'both', text: 'The token counter is honest: it shows what a reply really took, and the limits are higher: 500,000 a day without an account, 1,000,000 on Free and 4,000,000 on Pro. Replies also start a little sooner.' },
      { where: 'both', text: 'Each answer has a small Copy button beside it, and "How I got this" is a row under the answer that opens the working. Coe Mini reads the words printed on the page, so it no longer says "converging" when the page says "concave".' },
      { where: 'mini', text: 'Coe Mini can answer by itself: when a new set of questions appears on a school site it works them out at once, and when the page shows one done it moves to the next. Switch it off in Settings, "Answer questions as they appear". It never types or presses anything.' },
      { where: 'mini', text: 'Sparx Maths and Sparx Science are read the same way, and Coe Mini follows along as the page changes. Coe Mini\'s Settings keep their row of tabs, with Done at the top and the same icons as Coe.' },
      { where: 'both', text: 'The owner can see how many tokens someone has left and gift them more (+50,000, +1,000,000 or no limit) for a week or until a date. They see a banner at the top saying what they were gifted and until when.' },
      { where: 'web', text: 'The page buttons (Find the questions, Explain this page, Summarise, Practice questions, Look at the screen) are only in Coe Mini now, because a website cannot read other pages. The Coe logo also turns on its own now and then, in Coe and in Coe Mini.' },
    ], before: ['Signing in could skip the account chooser, and Coe showed your email instead of your name.', 'A reply could take far more tokens off than it showed, and the daily limits ran out too fast.', 'Coe Mini sometimes used a different word from the one on the page, and Sparx Science and Maths shared one question at a time.'],
  },
  {
    v: 'b-2026.21.11.q', date: '21 November 2026',
    items: [
      { where: 'mini', text: 'When the page shows a question as done and right, Coe Mini turns that question\'s number into a green tick. It only looks at the page and never types or presses anything.' },
      { where: 'both', text: 'A ticked question stays ticked when you open the chat again, in Coe and in Coe Mini. The question you are on has a black outline, and the green bar under it is gone.' },
      { where: 'both', text: 'Tidy-up: the Directions button had green words on a green box, and the question header and chosen theme looked different on the website. Both now match Coe Mini.' },
      { where: 'mini', text: 'Coe Mini\'s Settings are tidier: the Data tab no longer shows its buttons twice, the tab bar no longer covers the intro line, and the switches and dropdowns line up.' },
      { where: 'web', text: 'On phones, the top bar no longer sits on top of the chat list when you open it.' },
    ], before: ['The question numbers never showed which questions the page had marked right.', 'Some boxes had the wrong colour or sat too close together, and one Settings tab showed everything twice.'],
  },
  {
    v: 'b-2026.21.11.p', date: '21 November 2026',
    items: [
      { where: 'mini', text: 'Coe Mini no longer mistakes a number pad on the page for the questions. It finds the real question tabs and ignores the keys 0 to 9.' },
      { where: 'mini', text: 'It works each answer out as it reads, so the first one shows in a few seconds, not after the whole page. You can look at the early ones while the rest come in.' },
      { where: 'both', text: 'Questions show one at a time, with a back arrow, a numbered box for each question and a next arrow, not one long list. The cards are the same in Coe and in Coe Mini.' },
      { where: 'both', text: 'The working now lives under How I got it. The separate Working button is gone.' },
      { where: 'both', text: 'Open a chat that answered a page and the question cards come back, not plain text. A chat made in Coe Mini shows the cards on the website, and the other way round.' },
    ], before: ['A number pad\'s keys were read as questions, and its digits were typed into the answer box.', 'Every answer arrived in one long list after the whole page was read, and a chat that had them came back as plain text.'],
  },
  {
    v: 'b-2026.21.11.o', date: '21 November 2026',
    items: [
      { where: 'mini', text: 'Coe Mini now reads every question tab, 8 of 8 and not 6. A slow or locked question gets its own card with Try again, and Coe tries a few times before it gives up.' },
      { where: 'mini', text: 'It stays on the window and tab you started in. Go to another tab and it warns you. Go to another browser window and it carries on, using the right one.' },
      { where: 'mini', text: 'Screenshots are only for Coe to look at, so they are no longer shown on the answers.' },
      { where: 'mini', text: 'Fewer notices: one slim line at a time, a run of locked questions is one card, and the header stays on one line.' },
      { where: 'mini', text: 'Resizing is smoother: the blocks glide to their new places as you drag the sidebar edge, instead of jumping.' },
    ], before: ['It read only 6 of 8 Sparx questions, showed screenshots on the answers, and could pick up the wrong browser window.', 'Several grey notices stacked above the answers, and a locked question got a card each.'],
  },
  {
    v: 'b-2026.21.11.n', date: '21 November 2026',
    items: [
      { where: 'both', text: 'Menus now open out of their own button: down from one at the top, up from one at the bottom (Coe Mini\'s profile and apps buttons). The scroll has a comic-book dot edge, in every PMC app.' },
      { where: 'mini', text: 'Coe Mini shows each answer big, with the question it answers above it, so you can read it at a glance. Answers with parts (a, b, c) get a row each.' },
      { where: 'mini', text: 'Coe Mini has a minimum width. Narrower than that, it asks you to drag the sidebar wider, and that message now fades in and out instead of popping.' },
      { where: 'mini', text: 'It reads Sparx-style pages more reliably: plain Q1 to Q8 boxes count as tabs, and slides that are slid out of view are ignored.' },
    ], before: ['Menus always rolled down, even from a button at the bottom, and the expand-the-sidebar message popped in.', 'Answers were small and did not show which question they belonged to.'],
  },
  {
    v: 'b-2026.21.11.m', date: '21 November 2026',
    items: [
      { where: 'mini', text: 'Coe Mini now handles sites that show one question at a time, like Sparx. It opens each question tab, takes a screenshot, and answers only what is on screen, so nothing is made up.' },
      { where: 'mini', text: 'It ignores anything a person cannot see (hidden, faded or off-screen text, tabs, logos), so the 8 questions of a homework are found as 8, not 20.' },
    ], before: ['On Sparx it counted the logo, the Q1 to Q8 tabs and hidden text as questions, then made up questions and answers for them.'],
  },
  {
    v: 'b-2026.20.11.l', date: '20 November 2026',
    items: [
      { where: 'both', text: 'The apps menu and the account menu now roll out like a scroll and roll back up, the same in every PMC app (Coe, Coe Mini, PMC ID and PMC Tools). The apps menu is a bordered grid that turns black where you point, with Privacy Policy and Terms of Service underneath.' },
    ], before: ['The apps and account menus popped up and faded, and each PMC app did it a little differently.'],
  },
  {
    v: 'b-2026.20.11.k', date: '20 November 2026',
    items: [
      { where: 'mini', text: 'Coe Mini now reads a homework or worksheet page properly. It follows the numbers 1, 2, 3 down the page, so 8 questions are found as 8 (not 20, and not the instructions or a list inside a question). Multiple choice is spotted however the choices are written (a, b, c or A, B, C, on separate lines or one line, tick boxes, or a lettered list), and (a) and (b) parts stay with their question and are all answered. Each question gets its own diagram, and Coe Mini also takes a screenshot of each question and reads that as well as the text, so it sees the numbering, the choices and the diagram the way you do. If the browser has not allowed screenshots yet there is one Allow screenshots button, and it works on every site after that.' },
    ], before: ['Coe Mini could count an instruction line as a question, or find 20 where there were 8.', 'It treated (a) and (b) parts as multiple choice, missed real multiple choice, and gave questions no diagram, so it said it could not see one.'],
  },
  {
    v: 'b-2026.20.11.j', date: '20 November 2026',
    items: [
      { where: 'mini', text: 'Coe Mini presses buttons properly now. It does a full press where a person would (so search buttons, Save buttons and menus on pages like YouTube respond), checks that the page really reacted, tries another way if it did not, and says so in the job card if it still did not work, instead of ticking it off. It can also press Enter in a box (after typing in a search bar), types into rich editors, and finds buttons inside the page\u2019s hidden boxes. If a bar or pop-up is in the way it says so and does not press through it.' },
    ], before: ['Coe Mini moved to a button, said it had pressed it, and ticked the step even when nothing happened (a YouTube search, a Save button).', 'It only ever did a single quick click, which many pages ignore.'],
  },
  {
    v: 'b-2026.20.11.i', date: '20 November 2026',
    items: [
      { where: 'mini', text: 'Coe Mini now finds the right picture on a page. Name it (\u201cthe lake photo\u201d), count it (\u201cthe second image\u201d, \u201cthe last chart\u201d) or point (\u201cwhat is this\u201d, and it looks at what you can see). It skips logos, adverts, icons and banners behind words, and it reads pictures that are drawn as an inline SVG, a canvas, a video frame or a CSS background, or sit inside a frame, as well as ordinary images. Ask about all of them and it looks at up to six. If no picture on the page can be read, it says so and does not guess.' },
    ], before: ['Coe Mini looked at the biggest pictures on the page, which were often a banner or a logo and not the one you meant.', 'Pictures drawn as a background, a chart or inside a frame were missed.'],
  },
  {
    v: 'b-2026.14.11.h', date: '14 November 2026',
    items: [
      { where: 'both', text: 'PMC Account is now PMC ID, and lives at accounts.pmcstudios.uk. Everything works the same; only the name and the address changed.' },
      { where: 'both', text: 'Change your name and picture on PMC ID itself. It opens right there (no trip to Coe\u2019s settings), and Coe and Coe Mini show the new name and picture. The picture in the account menu opens it too.' },
      { where: 'web', text: 'PMC ID can now download all your data in one file, and delete your PMC ID and everything saved with it (it asks you to type your email first, and stops if a Pro plan is still running).' },
      { where: 'web', text: 'PMC ID has a Sign in with PMC page for developers: add a site, copy the button and the code. The \u201cGet the code\u201d and \u201cHow to add the button\u201d links now go there.' },
      { where: 'mini', text: 'Coe Mini can look at pictures on a page. Ask about a picture, diagram, figure or chart and Coe looks at the biggest ones (up to four), even ones further down the page, and reads their descriptions and captions too. Nothing else on the page is moved.' },
      { where: 'both', text: 'The account menu shows the name you chose in PMC ID or About you, not the start of your email.' },
    ], before: ['Changing your name or picture on the PMC ID page sent you to Coe\u2019s settings.', 'Developer links on PMC ID led nowhere.'],
  },
  {
    v: 'b-2026.12.11.g', date: '12 November 2026',
    items: [
      { where: 'both', text: 'Setup starts with a Sign in with PMC box on its first screen: pick an account already used on this device, sign in, make a PMC ID, or carry on as a guest. Then it goes on to the same full-screen questions as before.' },
      { where: 'both', text: 'Do this later leaves setup at once, and Enter setup in Settings, under Profile, brings it back any time.' },
      { where: 'both', text: 'Settings\u2019 account tab is now Profile and only holds what you need there: your picture, your plan, Enter setup and Delete my account. Sign out lives in the account menu.' },
      { where: 'both', text: 'When the account menu opens, the rest of the screen dims and a soft halftone dot glow comes out from behind the menu. It fades in and out with the menu.' },
      { where: 'both', text: 'Tab titles follow one rule on every PMC site: the home page is PMC Coe, and every other page is Page name - PMC Coe. In a chat it is the chat\u2019s name first.' },
      { where: 'both', text: 'The account menu and the By PMC apps menu look like Google\u2019s: a green card with your picture, name and email, your accounts under it, a red Sign out, Manage your PMC ID and Settings. The pencil on your picture opens your picture settings. By PMC is a grid of big tiles that says You are here on the one you are on.' },
      { where: 'web', text: 'Your PMC ID page is simpler: a menu down the side (Your account, Password, Devices, Data and privacy, For developers). Your account shows your picture, name and email, a button to change them in Coe, and the apps and sites you use, PMC or not. Nothing is on it just to fill space. A device remembers the accounts it used, so Sign in lists them.' },
      { where: 'mini', text: 'Coe Mini only reads the page you are on when your message is about it (this, the page, my answer, question 4, Look at the screen and the buttons under the chat). A general question like what does camisa mean never touches the site. If it turns out to need the page, Coe reads it then. Right after a page answer, a short follow-up keeps the page.' },
      { where: 'web', text: 'The PMC ID page remembers the accounts used on a device (email, first name and a small picture, never a password or key). With one saved, Sign in lists it to pick and has Use another account; with none saved it opens on Create account.' },
    ],
    before: [
      'Setup went straight to the questions and did not ask about your account.',
      'Settings had a long account tab with Sign out and your email on it.',
      'The page behind the account menu stayed bright.',
    ],
  },
  {
    v: 'b-2026.12.11.f', date: '12 November 2026',
    items: [
      { where: 'both', text: 'The account menu. Press your picture and a menu opens, like Google\u2019s: your name and email, Manage your account, Settings, the other accounts used on this device, Add another account and Sign out.' },
      { where: 'both', text: 'A By PMC button, next to your picture, opens a grid of every PMC site: Studios, Tools, Coe, Coe Mini and Account. The Account page has the same two buttons in its header.' },
      { where: 'both', text: 'Other accounts. Each account you sign in with on a device is remembered there (name, email and a small picture, never a password or a key). Press one to switch, or the cross to forget it. Switching signs you out safely first, then opens the sign-in page with that email already filled in. You still type the password, because other accounts\u2019 keys are not kept on the device.' },
      { where: 'both', text: 'Settings moved into the account menu, so the gear at the bottom of the chat list is gone and your name has room again.' },
    ],
    before: [
      'Your picture did nothing, and Settings was a gear at the bottom of the chat list.',
      'There was no way to see the other PMC sites from Coe, and no list of other accounts.',
      'Switching account meant signing out and typing the email again.',
    ],
  },
  {
    v: 'b-2026.12.11.e', date: '12 November 2026',
    items: [
      { where: 'both', text: 'PMC ID. One email and a password you choose, on one sign-in page (accounts.pmcstudios.uk) that Coe and Coe Mini both use. A one-time code by email is only used to check a new address and to reset a forgotten password. There is no Google, Microsoft or GitHub sign-in.' },
      { where: 'both', text: 'Sign in with PMC is the main button in Coe and in Coe Mini. Emailing a code is still there, as a small way in underneath.' },
      { where: 'both', text: 'Safer sign-in. A link can never sign you in. The PMC ID page hands you back only with a one-time value that your own browser made, and the key that travelled is swapped for a new one at once.' },
      { where: 'both', text: 'Your PMC ID page (accounts.pmcstudios.uk) is now a small dashboard: your email, the sites and apps you have used (PMC or not), signing out of every other device, and changing your password. Nobody can see your password, not even you, because only a scrambled copy is kept. Changing it asks for your current password and a code sent to your email.' },
      { where: 'both', text: 'Notifications, only if you allow them. Switch it on in Settings under Look and your browser asks first. When a reply is ready and you are on another tab or app, Coe says “Your reply is ready.” It never shows what the reply says.' },
      { where: 'both', text: 'If the PMC ID page cannot be reached, Coe and Coe Mini open on the emailed code by themselves, so nobody is stuck.' },
      { where: 'both', text: 'A bigger icon. The star button now fills the whole icon in a browser tab, on an iPhone home screen, as the app icon and on the Coe Mini toolbar, and keeps its hard green shadow.' },
      { where: 'both', text: 'The privacy page now explains the PMC ID (what is kept, what is not, and that chats are not end-to-end encrypted) and notifications.' },
      { where: 'both', text: 'Signing out puts the theme back to normal PMC and removes your picture from that device. Both come back when you sign in again.' },
      { where: 'web', text: 'Text starts smaller on a phone (90%) and an iPad (85%). A size you choose yourself is kept.' },
      { where: 'both', text: 'The Coe and Coe Mini tabs over your chats are quieter: plain underlined tabs, not boxes.' },
      { where: 'web', text: 'Coe opens on a phone without needing a refresh or two. Each wait while it starts has a limit, a slow download is no longer thrown away, and if it really is stuck, Reload and Fix and reload sit under the logo and loading bar in the PMC style.' },
    ],
    before: [
      'Coe and Coe Mini signed you in with an emailed code every time, and a link in the address could sign a browser in.',
      'Signing out left your theme and picture on the device.',
      'The text was the same size on a phone as on a computer.',
      'The loading screen buttons looked plain and sat over the middle of the screen.',
      'The icon was small, with a lot of empty space round the star.',
      'There was no account page, and no notification when a reply was ready.',
    ],
  },
  {
    v: 'b-2026.11.11.d', date: '11 November 2026',
    items: [
      { where: 'both', text: '“What Coe did” looks like the summary in Claude Code: one quiet line, and when you open it a plain list with a dot for each step and its result under it.' },
      { where: 'both', text: 'Two tabs over your chats, Coe and Coe Mini, once you have chats from both. A chat from the other one opens on the right tab.' },
      { where: 'both', text: 'A plan is the same card in both: a progress bar, and a tick for each step done.' },
      { where: 'both', text: 'A job Coe Mini did on a page shows as the same Job card in Coe Mini and on the website.' },
      { where: 'both', text: 'If a PMC app will not open in a chat, Coe says so plainly, gives you the link to open it yourself, and offers another way.' },
      { where: 'mini', text: 'Coe Mini also takes pictures of diagrams that a homework site draws as a background image, so it can read them with the question.' },
      { where: 'both', text: 'Setup is a few short screens. Pick your theme, colours and comfort settings as you go. They follow you to your other devices.' },
      { where: 'both', text: 'Any colour. Pick your own theme colour with the PMC colour picker. Coe keeps the text easy to read.' },
      { where: 'both', text: 'The age question now says it’s only used to fit answers to you.' },
      { where: 'both', text: 'Button words stay visible when you hover or press. Text boxes no longer get a coloured outline when you click in.' },
      { where: 'both', text: 'Coe asks how it’s doing much less often.' },
      { where: 'both', text: 'New font names: PMC Header and PMC Font.' },
      { where: 'both', text: 'A short footer: made by PMC Studios, About, Privacy, Contact and the version. Open Coe buttons show the Coe logo.' },
      { where: 'both', text: 'New version numbers. b-2026.11.11.d reads year, day, month, then a letter that counts the versions put out this year (a, b, c … z, then za, zb …). The b means Beta.' },
      { where: 'both', text: 'Question cards. Each shows a tick and Done once answered, folds to one line (the arrow opens it), and can show how Coe got the answer. If it was wrong, Coe says sorry and tries again for free.' },
      { where: 'web', text: 'The shared chat page looks new: details at the top, a wide centred chat, and a way to report a chat.' },
      { where: 'web', text: 'Say yes to a PMC app and it opens in the same reply, not as a new message.' },
      { where: 'both', text: 'While Coe works you see just the turning Coe star.' },
      { where: 'web', text: 'A list of questions shows as the same cards as Coe Mini, so you can read and tick them off.' },
      { where: 'mini', text: 'Coe Mini can type an answer into an ordinary page with its own cursor, like a person: quick bursts, small pauses, and a slip it fixes. Never on homework or quiz sites.' },
      { where: 'mini', text: 'The cursor shows the Coe logo and what it’s doing, and wanders while an answer takes a while. Stop is in the panel (Esc still works).' },
      { where: 'mini', text: 'The panel says what Coe is doing right now (going to a question, moving to the box, typing), with a progress bar. Stop or Esc ends it at once.' },
      { where: 'mini', text: 'Coe Mini reads questions without clicking through them when they’re all on screen.' },
      { where: 'mini', text: 'Google Forms and Microsoft Forms. A quiz or school form gets the answer and working in the panel, and nothing is typed. For an ordinary form (a sign-up, a survey) Coe can fill it in from what you tell it, and Press Submit for me asks first, then presses Submit once.' },
      { where: 'mini', text: 'Stop highlights what Coe typed, deletes it and puts the box back as it was.' },
      { where: 'mini', text: 'The Homework site note above the questions is bigger and clearer.' },
      { where: 'both', text: 'Notices and problems look the same in both. Grey with an info icon is a notice (tokens, Pro, sign in, blocked network or microphone). Orange means Coe couldn’t get through. Red means something broke.' },
      { where: 'both', text: 'If your network blocks Coe you’ll see Coe may be blocked here. If the microphone is blocked or missing, Coe says so and how to fix it.' },
      { where: 'both', text: 'Coe knows the main UK exam boards (AQA, Edexcel, OCR, WJEC and Eduqas, CCEA, SQA, Cambridge International, the IB) and how they word questions.' },
      { where: 'mini', text: 'Coe Mini recognises many more homework, quiz and game sites, and still never types on them.' },
      { where: 'mini', text: 'Do a job on this page. Ask Coe Mini to do something on a page, like saving a file to GitHub. It shows the good and the risks first, asks before anything that can’t be undone, and never types passwords or works on school sites.' },
      { where: 'both', text: 'Ask before Coe uses the cursor is one setting in Coe and Coe Mini. Turning it off shows the good and the risks first.' },
      { where: 'mini', text: 'The home screen is tidier. The buttons change to fit the page you are on (a homework site, a video, a document), the extras are in a More window, and the Coe star sits top right like on the website.' },
      { where: 'mini', text: 'If the sidebar is too narrow, Coe Mini shows which edge to drag, whether the sidebar is on the left or the right.' },
      { where: 'both', text: 'Coe Mini is for computers only (Chrome, Edge and Firefox). Phones and iPads can’t add extensions, so Coe greys out its Coe Mini settings there.' },
      { where: 'both', text: 'A chat opens the same in Coe and in Coe Mini, whichever one made it: pictures, files, maps, plans, question cards, diagrams, folded sections, highlighted words and boxes all show.' },
      { where: 'web', text: 'Coe Mini in Settings shows the Coe Mini logo and the Chrome, Edge and Firefox logos. They say Coming soon, and each becomes a button to its store when Coe Mini is there.' },
      { where: 'both', text: 'Setup shows once. The first time you open version b-2026.11.11.d, signed in or not, you get the setup. After that it never comes back, and not on your other devices either. A new account, or one deleted and made again, gets it once.' },
      { where: 'both', text: 'Words fade in one letter at a time, like being unveiled.' },
      { where: 'both', text: 'All the writing animations are gone. While Coe works, writing included, you see just the turning Coe star.' },
      { where: 'both', text: 'The tab icon in Coe and the toolbar button in Coe Mini show a turning ring while an answer is written, then just a tick when it is ready. No badge in the corner.' },
      { where: 'web', text: 'In the sidebar, a chat’s name shows a loading ring while its answer is written and a tick when it is done.' },
      { where: 'both', text: 'Every button looks right and reacts to hover and press without jumping about. The chat box buttons are redrawn.' },
      { where: 'web', text: 'Drop-downs match: Save, Find in this chat and the More menus share one look and one set of icons. (Coe Mini’s menus already did.)' },
      { where: 'both', text: 'Feedback and Report send an email to the Coe team by themselves, in a layout in the Coe style and fonts. No mail app opens.' },
      { where: 'both', text: 'A Feedback tab in Settings. The feedback box moved there from About.' },
      { where: 'both', text: 'Report chat is in the chat menu at the top. Say why, add a few words if you like, and choose whether the last few messages go with it.' },
      { where: 'web', text: 'The home page fits an iPad, even with the browser bar showing: all four blocks are back and nothing is squashed.' },
      { where: 'web', text: 'The shared chat page has one Open Coe button.' },
      { where: 'web', text: 'The code editor looks like the document editor but for code. It closes the sidebar, puts the Coe chat on the left, and lets you see the code, the preview, or both.' },
      { where: 'web', text: '“Getting a tool ready” looks neater, and the activity summary is clearer.' },
      { where: 'both', text: 'While Coe thinks you see the turning star, a word that changes every few seconds, and a timer. When it is doing something real it says what (Searching the web, Running code, Making a picture).' },
      { where: 'both', text: 'No more search boxes. A web search shows in the same line as thinking, and a quiet Sources row sits under the answer.' },
      { where: 'both', text: 'Coe checks an answer before it writes it, so you see the answer once and never a first try that changes.' },
      { where: 'both', text: 'The tab says the chat name then Coe (just Coe when no chat is open). Days have a divider (Today, Yesterday, the date). Under your message: Copy, Edit and the time.' },
      { where: 'both', text: 'The focus ring only shows when you use the keyboard. Menus and dropdowns open quickly towards the side that has room.' },
      { where: 'both', text: 'Maps work in Coe Mini, and Coe draws a map right in the chat instead of giving a Google Maps link.' },
      { where: 'both', text: 'Hand a job to the other Coe. Ask Coe for something only Coe Mini does and it says so, with the right Add button for your browser and a Send this to Coe Mini button. Ask Coe Mini for something only Coe does and it asks Switch to normal Coe?, then opens your Coe tab (or the one already open). The one that receives it always asks before using it.' },
      { where: 'both', text: 'Links from Coe Mini to something done in Coe open that chat in Coe, and the document too when there is one.' },
      { where: 'web', text: 'The Coe Mini linking code shows as a temporary chat in Coe, with a big code. Only Accept or Decline there links it, never in Coe Mini. Leave it by starting or opening another chat.' },
      { where: 'both', text: 'Coe Mini shows What Coe did the same way Coe does: PMC apps, code, pictures, documents and project steps in one folded line.' },
      { where: 'both', text: 'When a PMC app has finished, the result is written in the reply. You never have to open the app or a fold to find it.' },
      { where: 'mini', text: 'Coe Mini is Coe in the sidebar: a little companion and helper. Ask it anything, with or without the page, and it looks at the page when that helps.' },
    ],
    before: [
      'Coe Mini was offered as a file to download from the Coe website.',
      'The setup was one long page, with no theme or colour choices.',
      'You could only pick from a few theme colours.',
      'Fonts were called Caracteres L2 and L4.',
      'There was no footer or credits page. The letter on a version counted the versions in one day.',
      'Setup was remembered by the device, so a deleted and remade account could skip it, and another device could ask again.',
      'A pencil appeared while Coe wrote, and words faded in a few at a time.',
      'Feedback and Report opened your mail app.',
      'A question card had no Done tick and could not be folded.',
    ],
  },
  {
    v: '2026.10.11', date: '10 November 2026',
    items: [
      { where: 'both', text: 'Profile picture. Add one in Settings, Account. It shows in Coe and in Coe Mini, with or without an account.' },
      { where: 'both', text: 'Kinder answers. Coe is gentler and less blunt, and greets you in five words or fewer.' },
      { where: 'both', text: 'Banned accounts. A banned account cannot ask or make more answers, and is told to write to contact@pmcstudios.uk.' },
      { where: 'both', text: 'Errors look and read the same in Coe and Coe Mini, and sit just above the chat box.' },
      { where: 'both', text: 'The green page colour is now called Theme.' },
      { where: 'both', text: 'The words Coe shows while it thinks change as it works, so a long wait never says the same thing twice.' },
      { where: 'both', text: 'Feedback bonus. Send feedback in Settings, About, and get extra tokens once a day.' },
      { where: 'web', text: 'The Plans page is built again from scratch in the new look: a Free panel, a green Pro panel, a monthly or yearly switch and a meter for today\'s tokens.' },
      { where: 'web', text: 'The PMC Studios logo shows in only three places: the loading screen, the sign-in page and About.' },
      { where: 'mini', text: 'The PMC Studios logo shows in only two places: the sign-in screen and About.' },
      { where: 'mini', text: 'A top bar like the one on the website (the black island), with the chat name, the page and the files.' },
      { where: 'mini', text: 'A smaller account bar under the chat box, with the token meter along its top edge.' },
      { where: 'mini', text: 'Coe Mini reads each page you open, on your device. It uses no tokens. Turn it off in Settings, Browser.' },
      { where: 'mini', text: 'The double-checked mark is a small shield that opens to the right when you press it.' },
      { where: 'mini', text: 'A narrow window shows a short note about how to make Coe Mini wider.' },
    ],
    before: [
      'The Plans page was black, with the old header.',
      'Coe Mini had a sidebar button on top, and its errors looked different from the website\'s.',
      'There was no profile picture, and no notice for banned accounts.',
      'Greetings were longer, and answers were blunter.',
      'The green page colour was called Green.',
    ],
  },
];

export const NEWEST = RELEASES[0];
export const versionLine = COE_VERSION;

/** What goes into Coe's own instructions: its version, and the list of what changed, for the app it is running in. */
export function versionPrompt(app: 'web' | 'mini'): string {
  const mine = (c: Change) => c.where === 'both' || c.where === app;
  const name = app === 'mini' ? 'Coe Mini' : 'Coe';
  const r = NEWEST;
  return [
    '# Your version and what is new',
    `You are ${name}, version ${COE_VERSION}. The number reads year, day, month, then a letter: ${parseVersion(r.v)?.year}, ${parseVersion(r.v)?.day}, ${parseVersion(r.v)?.month}, which is ${r.date}. The letter counts the versions put out this year (a is the first, then b, c, and after z comes za, zb), so ${r.v.split('.').pop()} is number ${parseVersion(r.v)?.n} of the year. A b at the front means Beta, and RC means Release Candidate, a version that is nearly ready. ${COE_BETA ? 'Coe is still in Beta, so it keeps changing and can have rough edges. ' : ''}Coe and Coe Mini share one version number.`,
    `If the person asks what is new, what changed, what you can do now, or what you were like before, answer from this list in your own words, short and friendly, and never claim a change that is not on it. Do not bring it up otherwise.`,
    `New in ${r.v}:`,
    ...r.items.filter(mine).map((c) => `- ${c.text}`),
    'What it was like before this version:',
    ...r.before.map((t) => `- ${t}`),
  ].join('\n');
}
