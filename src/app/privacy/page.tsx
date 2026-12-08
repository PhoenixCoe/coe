import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '@/ui/SiteFooter';
import { UiIcon } from '@/ui/icons';

export const metadata: Metadata = { title: 'Privacy', description: 'What Coe and Coe Mini keep, why, who sees it, and how you stay in charge. For everyone, wherever you live.' };

/** The date this page was last changed. */
const UPDATED = '5 December 2026';

type Group = { h: string; rows: [string, string][] };

const GROUPS: Group[] = [
  {
    h: 'The short version',
    rows: [
      ['No ads, no selling', 'Coe and Coe Mini have no ads. They do not sell or rent your information, and they do not follow you around the web or build a profile of you to show you things.'],
      ['What leaves your device', 'What you type, and any file or picture you add, goes to an AI company so it can write your answer. Without an account, your chats stay on your device. With an account, they are saved so they follow you from one device to the next.'],
      ['You are in charge', 'In Coe’s Settings you can export all your chats, delete them, or delete your whole account yourself. The rest of this page says exactly what is kept and why.'],
    ],
  },
  {
    h: 'Who is responsible',
    rows: [
      ['Who runs Coe', 'Coe and Coe Mini are made by PMC Studios in the United Kingdom (pmcstudios.uk). PMC Studios is the “controller” of the information on this page, which means it decides why and how that information is used. For anything about your information, email contact@pmcstudios.uk.'],
      ['Your PMC ID', 'You sign in on id.pmcstudios.uk with an email and a password you choose. Coe and Coe Mini never see your password: you type it on that page and it goes straight to the sign-in service, which keeps it scrambled so nobody, PMC included, can read or show it. Coe is handed a sign-in that lasts a while, not your password. The page also keeps a short list of the sites you use with the account (a name and a time) so your account page can show them. Your chats are protected on the way and by the sign-in rules on the database, but they are not end-to-end encrypted: the people who run Coe could technically read them.'],
    ],
  },
  {
    h: 'What is kept, why, and for how long',
    rows: [
      ['Your account', 'Your sign-in email, your plan, and what the PMC ID needs to sign you in. It is used to run the account you asked for (the legal reason is the contract between you and Coe). It is kept until you delete your account.'],
      ['Your chats and About you', 'Your chats, the files and pictures in them, your settings, and your About you answers. They are used to answer you and to keep your chats on every device (legal reason: the contract). They are kept until you delete a chat or your account. You can skip every About you question. Without an account none of this is kept by Coe: it stays on your device.'],
      ['Daily counts', 'How many tokens, searches and pictures you have used today, so the daily limits work. For someone who is not signed in, the count is kept against a scrambled (hashed) version of the network address, not a name. The legal reason is legitimate interests: keeping Coe fair and safe for everyone. You can object to this at any time. A signed-in person’s counts are kept with the account and go when it goes.'],
      ['Feedback and reports', 'What you write when you send feedback or report a problem, with the version of Coe you used. It is emailed to PMC Studios so it can be read and fixed (legal reason: your consent, because you choose to send it). It is kept as long as it is needed to deal with it, and then deleted.'],
      ['Payments', 'Pro is paid through Stripe. Your card details go to Stripe and never to Coe. Coe keeps your plan and the reference Stripe gives it. Records of payments are kept as long as the law requires, which in the UK is usually six years (legal reasons: the contract, and the law).'],
      ['Notifications', 'Off until you turn them on in Settings, and your browser asks first. A notification only says that a reply is ready. It never shows the reply. Turn it off in Settings or in your browser (legal reason: your consent).'],
      ['Sharing a chat', 'If you share a chat or a page, anyone with the link can see what you shared. You can stop sharing whenever you like, and the link stops working.'],
    ],
  },
  {
    h: 'Coe Mini',
    rows: [
      ['What Coe Mini reads', 'The page you are on. With Read each page as I go on (it is on by default), it reads each page on your device so it is ready, and nothing leaves your device. It sends the page title and address with the page text, the words you selected or a picture of the screen to Coe, and on to the AI, when you press a button or send a message. It presses Submit only on an ordinary form, only after you say yes, and never on school work.'],
      ['Answering questions by itself', 'On school and quiz sites you have allowed, Coe Mini can read each question as it appears, by taking a picture of it, and work out the answer without you pressing anything. This is off until you switch it on, in setup or in Settings (legal reason: your consent). While it is on, it uses your tokens each time. Switch it off and Coe Mini reads nothing until you press the button.'],
      ['How Coe Mini uses it', 'Only to give you the answer or explanation you asked for. It is not sold, not used for ads or to judge credit, and not shared with anyone except the AI service that writes your reply, or where the law requires it. People do not read it unless you agree, it is needed to keep things secure, or the law requires it. Coe Mini’s use of information it gets from the browser follows the Chrome Web Store User Data Policy, including its Limited Use requirements.'],
      ['What it never does', 'No ads. No selling your data. No using your chats to show you ads. On homework and quiz sites Coe Mini shows the answer and the working in its panel. It does not type into those pages or press Submit.'],
    ],
  },
  {
    h: 'Who else gets to see it',
    rows: [
      ['The AI', 'What you type, and any file or picture you add, goes to Coe’s server, which sends it to the AI company (OpenAI) to get your answer. A web search sends your question, or a link you add so the page can be read, to OpenAI’s web search. A voice message you send, or a picture you ask for, goes to OpenAI as well. On Pro you can use your own AI key. Then your messages go to the company whose key it is, under that company’s own terms.'],
      ['The companies that run Coe', 'Supabase keeps accounts and saved chats. Cloudflare runs Coe’s server, so it sees each request and the network address it came from. GitHub hosts the Coe website pages, so it sees the network address of people who open them. Resend sends the sign-in and feedback emails. Stripe takes payments. These companies only act on PMC Studios’ instructions and for the job described here, or under their own legal duties.'],
      ['Other services you choose to use', 'Place searches go to Google Places, and maps show tiles from OpenStreetMap, which can see the area you looked at. Running Python in Coe loads the Python runtime from the jsDelivr content network. Coe never reads your device’s location.'],
      ['Anyone else', 'Nobody else, unless the law makes PMC Studios hand something over, or it is needed to stop harm or abuse of Coe.'],
      ['Outside the UK', 'Some of these companies are outside the UK, mostly in the United States. When your information goes to one of them, PMC Studios relies on a safeguard UK law allows: the company is covered by a UK decision that its country is safe enough (for example, the UK–US data bridge), or the two sides have signed standard contract terms (the UK International Data Transfer Addendum or Agreement).'],
    ],
  },
  {
    h: 'Your rights',
    rows: [
      ['What you can ask for', 'You can ask what Coe holds about you and get a copy, have mistakes fixed, have your information deleted, ask for its use to be limited, take it with you, object to the uses that rely on legitimate interests, and take back any consent you gave. Most of this you can do yourself: Settings has Export all chats and Delete all chats, and your account page has Delete my account (cancel Pro first). For anything else, email contact@pmcstudios.uk. You will get an answer within one month.'],
      ['No decisions made by a computer alone', 'Nothing that has a legal or similarly serious effect on you is decided by a computer on its own. Coe’s answers are AI answers, and they can be wrong. Check anything important, and do not use them in place of a doctor, a lawyer or other professional.'],
      ['If something is wrong', 'Email contact@pmcstudios.uk first. You will hear back within 30 days, and sooner when possible. You can also complain at any time to the Information Commissioner’s Office (ico.org.uk, 0303 123 1113), or to the data protection authority where you live.'],
    ],
  },
  {
    h: 'If you are under 18',
    rows: [
      ['Who can use Coe', 'Coe is for people aged 13 and over. In some countries the age is higher, or a parent or carer has to agree for you to use a service like this: in Italy, for example, under 14s need a parent’s permission, and in parts of Europe the age is 16. Where that applies to you, ask a parent or carer first. If you are younger than 13, please do not use Coe or send it anything about yourself. If PMC Studios finds out that someone under 13 has an account, it deletes it.'],
      ['Built for young people', 'Many people who use Coe are students, so it follows the UK Information Commissioner’s Children’s Code. Anything that sends your pages anywhere on its own is off until you switch it on. There are no ads, no tracking, and nothing that nudges you to stay longer or share more than you need. Only what Coe needs to help you is collected, and nothing is used to judge you.'],
      ['For parents and carers', 'You can ask to see or delete your child’s information by emailing contact@pmcstudios.uk. Please write from the email address on the account, or tell us the address on the account, so it can be checked.'],
    ],
  },
  {
    h: 'Wherever you live',
    rows: [
      ['Everyone gets the same rights', 'The rights above are given to everyone, wherever they live. Where your own country’s law gives you more, those rights apply too.'],
      ['Europe and Switzerland', 'PMC Studios is in the UK and has no office in the EU. The UK rules above are the same in spirit as the EU’s, and you can complain to the data protection authority in your country as well as the ICO.'],
      ['The United States', 'Coe does not sell or share personal information for advertising, as US state laws such as California’s define those words. You can ask to know, correct or delete what Coe holds about you, and you will not be treated worse for asking. Coe is not for children under 13 and does not knowingly collect their information.'],
      ['Where Coe is not offered', 'Coe is not offered in Belarus, Brazil, China (including Hong Kong and Macao), Cuba, Iran, North Korea, Russia, Syria and Venezuela, or in Crimea, Donetsk and Luhansk. This is because the AI company that writes the answers does not operate there, or because the local law for children online asks for more than Coe does yet. In those places Coe tells you it is not available and does not send anything on to the AI.'],
    ],
  },
  {
    h: 'Cookies and storage',
    rows: [
      ['What is stored on your device', 'Coe stores your sign-in, your settings and, without an account, your chats on your device, so that it works. That is needed to give you what you asked for, so Coe does not ask for cookie permission. There are no advertising or tracking cookies, and no analytics.'],
    ],
  },
  {
    h: 'Changes and questions',
    rows: [
      ['Changes', 'When this page changes in a way that matters, the date at the top changes and the change is listed in Coe’s What’s new.'],
      ['Questions', 'contact@pmcstudios.uk'],
    ],
  },
];

export default function Page() {
  return (
    <main className="pn">
      <i className="ht" aria-hidden><i /><i /><i /></i>
      <header className="pn-isl">
        <Link className="isl-b" href="/" aria-label="Back to Coe" title="Back to Coe"><UiIcon name="left" size={22} /></Link>
        <h2 className="isl-title d">Privacy</h2>
      </header>
      <div className="pn-in pv">
      <h1 className="d">Privacy</h1>
      <p className="tx pv-lead">Coe and Coe Mini, in plain words. Updated {UPDATED}.</p>
      {GROUPS.map((g) => (
        <section key={g.h} className="pv-g">
          <h2 className="d">{g.h}</h2>
          <dl>
            {g.rows.map(([h, t]) => (<div key={h}><dt className="d">{h}</dt><dd className="tx">{t}</dd></div>))}
          </dl>
        </section>
      ))}
      <p className="tx pv-end">Questions: contact@pmcstudios.uk</p>
      <Link className="btn gold" href="/">Back to Coe</Link>
      <SiteFooter />
      </div>
    </main>
  );
}
