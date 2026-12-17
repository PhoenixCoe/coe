# Setting up Coe

Do parts 1 to 3 first. Already set up from an earlier zip? You only need to upload the files (part 1, step 1) and paste `worker/worker.js` into the Worker again (part 3, step 2). Part 4 (Stripe) can wait. Until it is done, Pro shows "Not on sale yet" and everyone is on Free.

## 1. Put the site online (GitHub Pages)
1. Make a new GitHub repository. Upload this folder to it.
2. Repository > **Settings** > **Pages** (left menu, under "Code, planning, and automation") > Build and deployment > **Source: GitHub Actions**.
3. Where pmcstudios.uk is managed, add a DNS record: type `CNAME`, name `coe`, value `<your-github-name>.github.io`.
4. Settings > Pages > Custom domain: `coe.pmcstudios.uk`. Tick **Enforce HTTPS** when it lets you.

## 2. Accounts and saved chats (Supabase)
1. supabase.com/dashboard > **New project**.
2. **SQL Editor** > New query. Paste all of `supabase/setup.sql`. Run.
3. **Authentication > URL Configuration**. Site URL: `https://coe.pmcstudios.uk`. Redirect URLs > add `https://coe.pmcstudios.uk/**`. Save.
4. Supabase will only send sign-in emails from your own sender. Make one (free):
   - resend.com > **Domains** > add `mail.pmcstudios.uk`. Add the DNS records it shows, exactly, then press Verify.
   - Resend > **API keys** > create a key (name `Coe`, permission: sending access). Copy it now. It is only shown once.
5. Supabase > **Authentication > Notifications > Email > SMTP Settings**. Turn on custom SMTP. Sender email `coe@mail.pmcstudios.uk` (not no-reply: Resend flags no-reply addresses), sender name `Coe`, host `smtp.resend.com`, port `465`, username `resend`, password = the Resend key. Save.
6. Supabase > **Authentication > Email Templates**. Do this for **Confirm sign up**, then **Magic link or OTP**: set the **Subject heading** to `{{ .Token }} is your Coe code`, delete the message, paste in everything from `email/login-code.html`, and Save. The email then shows the PMC-style card with the 6 digit code. The pictures load from `https://coe.pmcstudios.uk/email/`, so deploy the site first.
   - Stop the emails landing in spam: in Resend, turn **open and click tracking off** for the domain. Add a DNS TXT record named `_dmarc` on `pmcstudios.uk` with the value `v=DMARC1; p=none;` (skip it if a `_dmarc` record is already there). Mark the first email **Not spam** once. New sending domains start with no reputation, so it settles after a few days.
7. Supabase > **Settings > API Keys**. Copy the **publishable key** (starts `sb_publishable_`). The Project URL is `https://` + your project's reference ID + `.supabase.co`. The reference ID is the text after `/project/` in the dashboard's address bar (also under Project Settings > General > Reference ID). (If you only see the old keys, the **anon** key works the same.)
8. GitHub repository > **Settings > Secrets and variables > Actions > Variables** tab > **New repository variable**. Add `SUPABASE_URL` (the Project URL) and `SUPABASE_ANON_KEY` (the publishable or anon key). Add `COE_SERVER` in part 3.

## 2b. PMC ID (the sign-in page at id.pmcstudios.uk)
Do this once. Until it is live, Coe and Coe Mini open on the emailed code by themselves, so nobody is locked out while you set it up.

Supabase:
1. **SQL Editor** > New query. Paste all of `supabase/setup.sql`. Run. (Running it again is safe. It adds the new list of sites an account has used.)
2. **Authentication > Sign In / Providers > Email**. Make sure: **Confirm email** is on, **Minimum password length** is `10`, **Require current password when updating** is on, and **Require reauthentication when changing password** is on. Also switch **Google** off (and any other provider that is on): Coe does not use it any more. Save. (If a label is not there, Supabase renamed it: use the search box at the top.)
3. **Authentication > URL Configuration** > Redirect URLs > add `https://id.pmcstudios.uk/**`. Save.
4. **Authentication > Emails** (Email Templates). For each one, set the Subject, delete the body, paste in the file from `email/`, Save:
   - **Confirm sign up**: subject `{{ .Token }} is your PMC ID code`, body `confirm-signup.html`
   - **Reset password**: subject `{{ .Token }} is your PMC ID reset code`, body `reset-code.html`
   - **Reauthentication**: subject `{{ .Token }} is your PMC ID confirm code`, body `reauth-code.html`

GitHub:
5. github.com > **New repository**. Name `pmc-accounts`. Public. Tick nothing else. **Create repository**.
6. Put the files in it: tell Claude "created it" and it uploads them. Or drag the whole `pmc-accounts` folder contents into the repo page (Add file > Upload files), including the `.github` folder, and **Commit**.
7. Repo > **Settings > Secrets and variables > Actions > Variables > New repository variable**. Add `SUPABASE_URL` (the same Project URL Coe uses) and `SUPABASE_ANON_KEY` (the same publishable key Coe uses). Never the secret key: the publish step stops if it sees one.
8. Repo > **Settings > Pages** > Source: **GitHub Actions**.
9. **Actions** tab > **Deploy PMC ID** > **Run workflow**. Wait for the green tick. If it goes red, the message says which setting is wrong.
10. Where pmcstudios.uk is managed, add a DNS record: type `CNAME`, name `accounts`, value `phoenixcoe.github.io`.
11. Repo > Settings > Pages > Custom domain: `id.pmcstudios.uk` > Save. When it lets you, tick **Enforce HTTPS**. This can take up to an hour.
12. Check it. In the `pmc-accounts` folder run `node check-setup.mjs`. It reads your live settings and prints what, if anything, still needs fixing. Last, open `id.pmcstudios.uk`, make an account, then press **Sign in with PMC** in Coe.

## 3. The server (Cloudflare Worker)
1. dash.cloudflare.com > **Workers & Pages** > **Create** (or **Create application**) > **Start with Hello World!** > **Get started**. Name it `coe-server`. Press **Deploy**, then **Continue to project**.
2. Press **Edit code** (top of the page). Delete everything in the editor, paste all of `worker/worker.js`, press **Deploy**.
3. Worker > **Settings** > **Variables and Secrets** > **Add**. Pick the type (Text or Secret), type the name and value, then press **Deploy**. Add these:

| Name | Type | Value |
| --- | --- | --- |
| `API_KEY` | Secret | your OpenAI key |
| `ALLOWED_ORIGINS` | Text | `https://coe.pmcstudios.uk` |
| `MODEL_SWIFT` | Text | optional. Leave empty to use `gpt-6-luna` |
| `MODEL_CORE` | Text | optional. Leave empty to use `gpt-6.1-terra` |
| `MODEL_DEEP` | Text | optional. Leave empty to use `gpt-6.1-sol` |
| `SUPABASE_URL` | Text | the Project URL from part 2 |
| `SUPABASE_ANON_KEY` | Text | the publishable (or anon) key from part 2 |
| `SUPABASE_SERVICE_KEY` | Secret | Supabase > Settings > API Keys > the **secret key** (starts `sb_secret_`), or the old **service_role** key. Never put it in GitHub. |
| `MODEL_SEARCH` | Text | optional. The model that does web searches. Leave empty to use the Core model |
| `MODEL_IMAGE` | Text | optional. Leave empty to use `gpt-image-2.5-flare` |
| `MODEL_TRANSCRIBE` | Text | optional. Voice in (and audio or video files). Leave empty to use `gpt-transcribe` (it falls back to `gpt-4o-mini-transcribe`) |
| `MODEL_AUDIO` | Text | optional. The model that listens in the Sound lab and names instruments and noises. Leave empty to use `gpt-audio-mini` |
| `RESEND_API_KEY` | Secret | optional. Emails written feedback to contact@pmcstudios.uk. See part 5. |
| `MAIL_URGENT` | Text | optional. Reports and "something is wrong" emails are marked urgent. Type `all` to mark every email, or `off` to mark none. |
| `GOOGLE_PLACES_KEY` | Secret | optional. Adds photos, ratings, phone numbers and websites to the business cards on maps. See part 9. Without it, maps still work through OpenStreetMap |

4. Copy the Worker address (like `https://coe-server.yourname.workers.dev`). GitHub repository > Settings > Secrets and variables > Actions > **Variables** > add `COE_SERVER` with that address. Then Actions > Deploy to GitHub Pages > **Run workflow**. Visitors never have to paste it.
5. OpenAI dashboard: set a monthly spending limit.

Never put `API_KEY`, `SUPABASE_SERVICE_KEY` or any Stripe key in the site, in GitHub, or in a chat. They only go in Cloudflare as **Secret**.

## 4. Take payments (Stripe)
Use Stripe's **test mode** first. Switch to live at the end.
1. stripe.com > create an account.
2. Product catalogue > Add product `Coe Pro`. Add two recurring prices: **$10 monthly** and **$110 yearly**. Copy both price ids (they start `price_`).
3. Developers > API keys. Copy the **Secret key** (starts `sk_`).
4. Developers > Webhooks > Add endpoint.
   - URL: `https://<your-worker-address>/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy the **Signing secret** (starts `whsec_`).
5. Settings > Billing > Customer portal > turn it on. This is what "Manage plan" opens.
6. Cloudflare Worker > add:

| Name | Type | Value |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Secret | the `sk_` key |
| `STRIPE_WEBHOOK_SECRET` | Secret | the `whsec_` key |
| `STRIPE_PRICE_PRO_MONTH` | Text | the monthly `price_` id |
| `STRIPE_PRICE_PRO_YEAR` | Text | the yearly `price_` id |

7. Test: sign in on the site > Plans > Get Pro > card `4242 4242 4242 4242`, any future date, any CVC. Pro turns on within a few seconds.
8. Go live: repeat steps 2 to 6 with live mode keys and ids.

## 5. Feedback emails to contact@pmcstudios.uk (optional, free tier is enough)
Messages people write in Coe (Settings > About > Tell us something, and the box after a Bad or Fine face) are emailed to contact@pmcstudios.uk. Without this part Coe still works: the person gets a button that opens their own email app instead.
1. resend.com > make a free account > **Domains** > **Add Domain** > `pmcstudios.uk` > add the DNS records it shows in Cloudflare (DNS > Records) > **Verify**.
2. Resend > **API Keys** > **Create API Key** (permission: Sending access) > copy it.
3. Cloudflare Worker > **Settings** > **Variables and Secrets** > **Add**: type **Secret**, name `RESEND_API_KEY`, paste the key > **Deploy**.
4. Optional: add a **Text** variable `MAIL_FROM` = `Coe <coe@pmcstudios.uk>` (must be on the domain you verified).
5. Test: Coe > Settings > About > Tell us something > write a line > Send. It should reach contact@pmcstudios.uk in a few seconds, laid out in the Coe style. Every email Coe sends goes to contact@pmcstudios.uk.

## 7. Coe using PMC Apps
Coe opens apps from `https://tools.pmcstudios.uk` inside the chat. Deploy the new PMC Apps build from this delivery first, because it contains the small piece that lets Coe drive an app. Without it the apps still open, but Coe cannot press their buttons. Free gets 5 runs a day in Coe, Pro is unlimited. The apps site itself stays free and AI-free.

## 9. Business photos and ratings on maps (optional, Google Places)
Coe makes maps and business cards without this, using OpenStreetMap. This adds photos, star ratings, phone numbers and websites. Google charges for it after a free monthly amount, so set a budget alert.
1. console.cloud.google.com > pick or make a project. Turn on billing for it (Google needs a card on file, even for the free amount).
2. **APIs & Services > Library** > search **Places API (New)** > **Enable**.
3. **APIs & Services > Credentials > Create credentials > API key**. Open the key > **API restrictions** > **Restrict key** > tick only **Places API (New)** > Save. (Leave website restrictions off: the key lives on the Worker, not on the site.)
4. Cloudflare Worker > Settings > Variables and Secrets > Add > type **Secret**, name `GOOGLE_PLACES_KEY`, paste the key > **Deploy**.
5. Cloud Billing > **Budgets & alerts** > make a budget (for example £10 a month) so you get an email if it climbs. The Worker already limits look-ups: Free 12 a day, Pro 400.

## 12. Getting the audio parts working (a short checklist)
**Audio (voice typing, Sound lab).** They all run through your Worker and your OpenAI key, so there is nothing else to switch on.
1. platform.openai.com > Billing: the account needs a payment method and some credit. (A key without credit gets errors on every audio call.)
2. Cloudflare Worker > Settings > Variables and Secrets: `API_KEY` must be your OpenAI key (Secret). Leave `MODEL_TRANSCRIBE` and `MODEL_AUDIO` empty unless you want to change a model.
3. Try it: press the microphone on the chat bar and talk. Then Ctrl+K > Sound lab and drop in a song.

**Voice on a Mac.** Safari and Chrome on a Mac ask for the microphone once. If you pressed Block: click the lock in the address bar and allow the microphone. If it still does not work: Apple menu > System Settings > Privacy & Security > Microphone > tick your browser. Tap anywhere on the page once before Coe talks, because Safari only plays sound after a tap.

## 10. If Coe will not open on someone's phone
Coe now fixes most of these by itself. When a file does not arrive it clears the old saved copy and tries once more, and if that fails it shows a box with **Try again** and **Fix and reload** instead of a blank page. A very slow connection shows "Coe is taking a while". The most common real cause was an old iPhone (iOS 16.3 or older) that could not read one line of code. That line is now guarded. Phones older than about iOS 14 can still struggle. Offline, the saved copy opens after 4.5 seconds.

## 11. Run the checks (optional, on a computer with Node 20+)
`npm install`, then `npm test` checks the feature list is over 75 and has no duplicates. `npx tsc --noEmit` checks the types.

## 8. Update the database (do this once if you already ran setup.sql before)
Supabase > SQL Editor > paste all of `supabase/setup.sql` again and run. It only adds what is missing: the `gifts` table and `owner_find_user` function (the Owner tab's token view and gifts), the `profiles` table (notes, study decks, your own styles) and the `shares` table with its `get_share` function (shared chat links). Without the shares part, everything else works; only "Share as a link" fails.

## 13. Publishing Coe Mini

Chrome and Edge only install extensions from their own stores (Chrome on Windows and Mac will not run one hosted on your site). Firefox can run a signed file you host yourself.

**Chrome Web Store** (steps checked against Google's pages on 15 December 2026)
1. Pick the Google account that will own it with care: the developer email cannot be changed later, so use one made for publishing and read its mail. Turn on 2-Step Verification on it. Open the Chrome Web Store developer dashboard, accept the developer agreement and pay the one-time registration fee (the dashboard shows the amount). Reason: the account is how Chrome emails you about reviews and takedowns.
2. Choose Add new item and upload `Coe-Mini-Chrome-Web-Store-upload.zip` (not the Chrome and Edge zip: that one carries a fixed ID for sideloading). The store runs an install test as soon as it is uploaded, so fix anything it reports before you submit.
3. Store listing: write the description, pick the Education category, add at least one 1280×800 screenshot and a 440×280 small tile.
4. Privacy tab: give the single purpose (a study helper in the side panel), say why each permission is needed, put `https://coe.pmcstudios.uk/privacy/` as the privacy policy, tick the data types it handles (website content, user activity) and confirm the Limited Use statement. Since 1 August 2026 the store checks that the data you collect is strictly necessary for that one purpose and that all of it is clearly disclosed, so the description must say what is sent (see the text below).
5. Distribution: Public, or Unlisted if you only want people with the link to find it. A new publisher starts with two published items, which is enough for Coe Mini. Leave Publish automatically ticked, or untick it to press Publish yourself within 30 days of approval. Submit for review: most are reviewed in a few days and some take a few weeks. Coe Mini asks for the `tabs` permission and optional access to all sites, and those are exactly the things that make a review slower, so expect the longer end. If it is still pending after three weeks, contact developer support.
6. When it is approved, copy the item ID from its store URL and add it to the Worker variable `EXTENSION_IDS` (comma separated, keep the existing ID), then deploy the Worker again.

**What to type in the store forms**
- Single purpose: Helps a student study. It reads the page they are on and explains it, finds the questions on it and shows answers with the working, in a side panel.
- sidePanel: shows Coe in the side panel. storage: keeps settings, chats and the sign-in on the device. activeTab and scripting: run Coe's own packaged reader on the page the person asks about. tabs: knows the address and title of the current tab, so it can tell when the person moves to a new page or a new set of questions appears.
- Site access: only `https://coe.pmcstudios.uk/*` at install. All other sites are optional and asked for later, one site at a time (or all sites if the person chooses). Notifications are optional and off until the person turns them on.
- Remote code: No. All code is inside the package. The sandbox page only draws diagrams and previews a page in a box with no browser or internet access.
- Data types to tick: Website content, Personally identifiable information, Authentication information. Tick all three certifications (not sold, not used for anything unrelated, not used for credit or lending).
- Description: say plainly what it does and what it sends: "When you ask about a page, Coe Mini sends the page's title, address and words (or a picture of the screen) to Coe's server, and on to OpenAI, to write the reply. On school and quiz sites you have allowed, it does this by itself while the panel is open, unless you turn Answer questions as they appear off in Settings. When you give it a job, it also sends what is on the page at each step, and it only clicks or types after you say yes. A link you add is sent to a web search. Not sold, not used for ads. Coe is for people aged 13 and over." Do not name other companies' products in the listing.

**Edge Add-ons** (free to register, checked 15 December 2026)
1. Sign in to Partner Center (partner.microsoft.com/dashboard/microsoftedge) with a personal Microsoft account and register as an Individual developer. There is no fee. Reason: a work or school account cannot be the owner.
2. Home > Edge > Overview > Create new extension, then drag in `Coe-Mini-Chrome-Web-Store-upload.zip` (the same one as for Chrome, without a `key`).
3. Availability: Public, all markets. Properties: Education category, your website and support email. Privacy: the same single purpose, permission reasons, data disclosures and privacy policy as for Chrome, and say no remote code.
4. Store listings: the description (250 to 10,000 characters), a 300×300 logo, and up to six 1280×800 screenshots. Press Publish, and in Notes for certification say that school-site answers are shown, not typed. Certification takes up to seven business days.
5. When it is approved, add its ID to `EXTENSION_IDS` as well and deploy the Worker again.

**Firefox** (addons.mozilla.org, checked 15 December 2026)
1. Log in to addons.mozilla.org with a Mozilla account and open the Developer Hub > Submit a New Add-on. Choose On this site to be listed, or On your own to get a signed `.xpi` you host yourself.
2. Upload `Coe-Mini-Firefox.zip` and wait for the validator. Fix errors; read warnings. The manifest already carries the data collection declaration Firefox now asks for and needs Firefox 140 or newer.
3. Coe Mini has hand-written plain code plus a few unmodified third-party minified libraries (diagrams, slides). If the form asks for source, say in Notes for reviewers that those files are the original release files of those libraries, unchanged, and that everything else is unminified.
4. Fill in the name, summary, description, support email, licence and categories, add the privacy policy link, and press Submit Version. Reviews can take a few days.

## Updating to RC-2026.5.12.U (owner steps, each with its reason)
1. Supabase > SQL Editor > paste all of `supabase/setup.sql` and run it. Reason: it adds the `topups` table and its `topup_add` and `topup_take` functions, which is where one-time gifts are kept so they stay until they are used. It also makes sure the `gifts` table and the `owner_find_user` function exist. It only adds what is missing, so it is safe to run again.
2. Cloudflare > Workers > `coe-server` > **Edit code** > delete everything, paste all of `worker/worker.js` from the `main` branch, press **Deploy**. Reason: the new limits (500,000 / 2,000,000 / 12,500,000 tokens a day), the honest token counting, the extra time after the limit, the one-time gifts that carry over to the next day, and the three kinds of gift only exist in the new Worker. The old one keeps the old limits and answers "That command is not known" to the new gift buttons.
3. Do NOT delete your old daily-limit Variables (`FREE_DAILY_TOKENS`, `PRO_DAILY_TOKENS`, `ANON_DAILY_TOKENS`). Reason: the new Worker never lets a limit go below 500,000 / 2,000,000 / 12,500,000, so an old smaller number cannot lower the limits, and a larger one you set on purpose still counts.
4. Optional: add the Variable `GRACE_PERCENT` only if you want a different amount of extra time (the default is 10, and 0 turns it off). Reason: without it the Worker uses 10% of the daily limit, never under 20,000 tokens.
5. Chrome Web Store > your Coe Mini item > Package > upload `Coe-Mini-Chrome-Web-Store-upload.zip` and submit it for review. Reason: Chrome only gives people the new Coe Mini once the store has approved the new zip. The Edge and Firefox zips go to their own stores the same way.

## Updating to RC-2026.5.12.ZA (owner steps, each with its reason)
1. Cloudflare > Workers > `coe-server` > **Edit code** > delete everything, paste all of `worker/worker.js` from the `main` branch, press **Deploy**. Reason: Pro is now 12,500,000 tokens a day, Coe Mini answering and jobs have their own count (150 steps a day on Free and signed out), and the list of places Coe is not offered only exist in the new Worker. The old one keeps enforcing the old numbers.
2. Nothing to run in Supabase this time. Reason: ZA adds no tables or functions (the one-time gifts SQL came with U).
3. Optional: to change where Coe is not offered, add the Variable `BLOCKED_COUNTRIES` with two-letter codes like `CN, RU`. Set it to `NONE` to block nowhere. Reason: without it the Worker uses its built-in list (Belarus, Brazil, China, Cuba, Hong Kong, Iran, North Korea, Macao, Russia, Syria, Venezuela, and Crimea, Donetsk and Luhansk). The owner is never blocked, so you can test from anywhere.
4. Chrome Web Store > your Coe Mini item > Package > upload `Coe-Mini-Chrome-Web-Store-upload.zip` (the one without a `key`) and submit it for review. Reason: Chrome only gives people the new Coe Mini once the store has approved the new zip. `Coe-Mini-Chrome-and-Edge.zip` is for loading by hand and has a `key`, so the store would refuse it.

## Updating to RC-2026.17.12.ZI (owner steps, each with its reason; this covers ZB to ZH too)
1. Nothing to run in Supabase and nothing to change in Cloudflare. Reason: ZI only changes when the scanning animation plays in Coe Mini (while it scans the page, not after) and the release notes. The Worker and the database are the same as for ZA.
2. Chrome Web Store > your Coe Mini item > Package > upload `Coe-Mini-Chrome-Web-Store-upload.zip` (the one without a `key`) and submit it for review. If ZH is still waiting for review, upload this one in its place. Reason: Chrome only gives people the new Coe Mini once the store has approved the new zip, and the store needs a higher version than the last one you uploaded (this one is 2026.12.17.35). `Coe-Mini-Chrome-and-Edge.zip` has a `key`, so the store would refuse it.
3. Edge Add-ons and Firefox: upload `Coe-Mini-Chrome-Web-Store-upload.zip` and `Coe-Mini-Firefox.zip` the same way if you have already submitted ZH there. Reason: each store keeps its own copy.

## Updating to RC-2026.15.12.ZH (owner steps, each with its reason; this covers ZB to ZG too, and is replaced by the ZI steps above)
1. Nothing to run in Supabase and nothing to change in Cloudflare. Reason: ZH only changes how the question cards look and work in Coe Mini and on the website (a Copy button for each box, tables with tick boxes, tick colours for how many tries a question took with a Learn this button, the scanning animation and its Settings choice, the in-page messages in the Coe Mini look, PMC fonts only). The Worker and the database are the same as for ZA.
2. Chrome Web Store > your Coe Mini item > Package > upload `Coe-Mini-Chrome-Web-Store-upload.zip` (the one without a `key`) and submit it for review. Reason: Chrome only gives people the new Coe Mini once the store has approved the new zip. `Coe-Mini-Chrome-and-Edge.zip` is for loading by hand and has a `key`, so the store would refuse it.
3. In the store listing, check that the single-purpose description still matches what Coe Mini does (it reads the page you are on and answers questions about it, only when you press a button or turn on Auto answer). Reason: the store reviews what the item says it does against what it asks for, and ZH changes nothing it asks for.
4. The table answers and the Copy buttons were tried on test pages that copy how Sparx lays out a tick table and a two-box question, not on a real Sparx account, so try one table question and one two-box question yourself before telling anyone. Reason: if a real Sparx table is built from boxes that are not ordinary tick boxes, Coe Mini works from the screenshot and still shows the table, but it only shows you where the ticks go; it never ticks on a school site.

## Updating to RC-2026.14.12.ZG (owner steps, each with its reason; this covers ZB to ZF too, and is replaced by the ZH steps above)
1. Nothing to run in Supabase and nothing to change in Cloudflare. Reason: ZG only changes how Coe and Coe Mini read, answer and look on the screen (new versions of a Sparx question, Wrong answers, Cancel and the in-page message while Coe Mini reads, pop-ups, asking you about a hidden part, flashcard decks, letter boxes and the maths font, the home cards fading in, and what Coe says about Phoenix). The Worker and the database are the same as for ZA.
2. Chrome Web Store > your Coe Mini item > Package > upload `Coe-Mini-Chrome-Web-Store-upload.zip` (the one without a `key`) and submit it for review. Reason: Chrome only gives people the new Coe Mini once the store has approved the new zip. `Coe-Mini-Chrome-and-Edge.zip` is for loading by hand and has a `key`, so the store would refuse it.
3. In the store listing, check that the single-purpose description still matches what Coe Mini does (it reads the page you are on and answers questions about it, only when you press a button or turn on Auto answer). Reason: the store reviews what the item says it does against what it asks for, and ZG changes nothing it asks for.
4. Flashcards (Sparx Maths and Science) were built from how those pages are described, not tried on a real Sparx account, so try one deck yourself before telling anyone. Reason: if the cards are not all in the page, Coe Mini reads the card on the screen the way it did before.

## Updating to RC-2026.9.12.ZE (owner steps, each with its reason; this covers ZB, ZC and ZD too, and is replaced by the ZG steps above)
1. Nothing to run in Supabase and nothing to change in Cloudflare. Reason: ZB to ZE only change how Coe and Coe Mini look, read and behave on the screen (error messages, titles, buttons, the first-use setup and tour, the always-on writing and judgment rules, the ask-first card for screenshots, Read again). The Worker and the database are the same as for ZA. The new writing rules are added to the prompt inside Coe and Coe Mini, so the Worker does not need them.
2. Chrome Web Store > your Coe Mini item > Package > upload `Coe-Mini-Chrome-Web-Store-upload.zip` (the one without a `key`) and submit it for review. Reason: Chrome only gives people the new Coe Mini once the store has approved the new zip. `Coe-Mini-Chrome-and-Edge.zip` is for loading by hand and has a `key`, so the store would refuse it. The Edge and Firefox zips go to their own stores the same way.
3. If you already use Coe Mini from a loaded zip, open `chrome://extensions` (or `edge://extensions`), find Coe Mini and press the reload arrow after replacing the folder. Reason: the browser does not reload an unpacked extension by itself, so you would keep seeing the old setup and tour.
4. To see the new first use yourself, open Coe in a private window (or clear the site data for coe.pmcstudios.uk) and open Coe Mini in a fresh browser profile. Reason: setup and the tour are shown once per person and the tour once per device, so on your own signed-in browser they will not appear again. Settings > Profile > Enter setup shows the questions again.

## Handy switches (Worker variables, all optional)
- `PRO_EMAILS`: emails that get Pro without paying, comma separated. For you and testers. Put your own email here: Pro is what unlocks "My own key" in Settings > Your AI.
- `FREE_DAILY_TOKENS` (2000000), `PRO_DAILY_TOKENS` (12500000): tokens a day for a signed-in person. A message costs what is new in it plus what comes back, so a short chat answer is a few thousand tokens and Free is thousands of chats a month. A smaller number set in Cloudflare is ignored, so a limit can never drop below these.
- `ANON_DAILY_TOKENS` (500000): tokens a day for someone who is not signed in, per network. (`ANON_IP_DAILY` from older zips does nothing now. Leaving it there is harmless; delete it only if you want the list tidy.)
- `GRACE_PERCENT` (10): extra time once the day's tokens are used, as a share of the limit and never under 20,000 tokens, so a job can finish and the person can make last changes. It is given once a day and does not carry into tomorrow. `0` turns it off.
- `REDO_FREE` (30), `REDO_PRO` (200): "Wrong? Redo" presses a day that cost no tokens. After that a redo counts like any message. A smaller number set in Cloudflare is ignored, the same as the token limits.
- `CHECK_FREE` (20), `CHECK_PRO` (200): free "double-check my answer" passes a day.
- `APPS_FREE` (10): PMC App runs a day on Free.
- `BLOCKED_COUNTRIES`: two-letter country codes where Coe is not offered, comma separated (for example `CN, RU`). `NONE` blocks nowhere. Left empty, the built-in list is used (see the ZA steps above). Reading the plan, deleting your own account, payments and the owner are never blocked.
- `REQUIRE_SIGNIN`: set to `1` so only signed-in people can chat.
- `OWNER_EMAILS`: your email (commas between several). It shows the owner tools in Settings. Checked on the server from the signed-in account.
- `BANNED`: emails to ban (commas, spaces or new lines). A banned person can sign in and see why, but cannot ask for or make anything.
- `FEEDBACK_BONUS` (50000, highest 100000): extra tokens, once a day, for answering "How am I doing?" or sending a message.
- `EXTENSION_IDS`: the store IDs of Coe Mini, comma separated (Chrome and Edge each give their own). Needed once a store has approved it. Leave `REQUIRE_SIGNIN` off while the stores review it.
- `ACCESS_CODE` (Secret): people need this word to use the server.

## Token gifts (Owner tab)
1. Run `supabase/setup.sql` once more. It adds the `gifts` table, the `topups` table and the `owner_find_user` function, which is where gifts are kept and how an email is looked up. It only adds what is missing, so running it again is safe.
2. Redeploy `worker.js` (paste it over the Worker code, Deploy). The gift buttons and the Look up button talk to the Worker, and an older Worker answers "That command is not known", so the new code has to be there.
3. Open Coe, sign in as an owner, type `/owner` in the chat box. Under **Token gifts**, type the person's email and press **Look up** to see their tokens left today.
4. Pick the kind of gift. **One time** gives an amount once: it is only used after the person's own tokens for the day, and what is left stays in their account tomorrow, the day after and so on until it is gone. **Every day until a date** gives extra tokens each day until the date you pick. **No limit (∞) until a date** lifts every limit (tokens, web searches, pictures and voice) until that date. Choose an amount (or type any whole number from 1 to 1,000,000,000) and press **Give**. The person sees a gold banner with a 🎁 and a short reveal on Coe and Coe Mini, which they can skip or switch off in Settings, and their Usage tab lists the gift. **Remove gift** ends it early. A dated gift ends by itself on its date.

## How it works
- Everything is counted in **tokens** (the pieces of words the AI reads and writes). A message costs what is new in it (the person's words, and any page or file they add) plus what comes back. The instructions and the chat so far are not counted again, so a short "hi" costs a few tokens; in a very long chat a small share of what has to be read again is counted too. Anonymous: 500,000 a day per network. Free signed-in: 2,000,000. Pro: 12,500,000. They reset at midnight UTC. A bar in the sidebar shows what is left, and a banner appears at the top of the chat when more than 90% is used.
- Coe Swift and Core count normally. Coe Deep counts double. A web search costs about 18,000 tokens and a picture about 30,000.
- Giving feedback ("How am I doing?") quietly adds 20,000 tokens for that day. Nothing in the app says so.
- Small daily allowances, counted apart from tokens: Free gets 2 Deep Work runs, 25 web searches, 16 pictures, 25 business look-ups, 6 Sound lab listens, 10 PMC App runs, 50 voice turns and 150 Coe Mini steps (signed out too). Pro gets 400, 1,500, 450, 1,500, 200, no limit, 10,000 and no Coe Mini count of its own, only its tokens. Redos and double-checks are in the switches above.
- Pro only: long replies, big files (up to 24 MB), zip/PowerPoint/Excel files in, the project folder, your own key.
- Web search uses OpenAI's web search tool through the Worker. Pictures use `gpt-image-2.5-flare`. OpenAI may ask you to verify your organisation before image models work (platform.openai.com > Settings > Organization > General).
- Voice typing: the mic button on the chat bar types what you say. It uses the Worker (speech to text) with your OpenAI key, so there is nothing to set up. Coe does not talk back.
- Sound and video files: attach an mp3, m4a, wav or webm and Coe types out what was said (with time stamps). Attach a video and Coe reads a few frames as pictures and types out the soundtrack. Free listens to about 6 minutes, Pro to 40. Each piece of about 3 minutes uses one voice turn.
- Maths: any equation, in LaTeX, is drawn properly, including chemistry (`\ce{H2O}`). Click an equation to copy its LaTeX. The maths keyboard (the Σ button) builds one with buttons and a live preview. Coe checks sums with a real maths engine instead of guessing.
- Study: flash cards and quiz answers can be saved to Study (header button). Cards come back on a spaced schedule (again, hard, good, easy), with a streak, points and levels. Decks follow the account when signed in, and can be exported or imported as a file.
- Slide decks: Coe can make a deck in the chat. Press Present for full screen (arrow keys, N for notes), or Save .pptx for PowerPoint. Tables of data can be sorted, totalled, charted and saved as CSV.
- Run button: on JavaScript and Python code in a reply. It runs in a sealed box on the visitor's device, with a time limit. Python loads from the jsDelivr CDN the first time (about 10 MB).
- My styles: Style > Write your own style. Your own ways of working are kept on the device and in the account.
- Share as a link: the share button in the header (or Ctrl+K > Share). It makes a read-only copy of one chat's words (no pictures or files) at `/share/#...`. Pages in it only run if the reader presses Show. The owner can stop sharing at any time. Needs the shares part of `setup.sql`.
- Install as an app: Ctrl+K > Install Coe as an app (or the browser's install button). Chats and Study open offline; chatting needs a connection. The site's `sw.js` only caches files from the same site and always fetches pages fresh when online.
- Look: Settings > Look has colour, text size, animations (full, calm, off), compact and easy-read spacing, click sounds and the Enter key. Click sounds are off by default. Settings > About lists everything Coe can do.
- Also in replies: interactive graphs (drag and zoom), quizzes with a score, flash cards, charts, live pages, games, music and animation pages. Ctrl+K opens a command list. Typing `/` in the message box lists shortcuts. "Style" picks tutor, maths mentor, examiner, coder and more. Chats save as Markdown, a web page, or PDF (from the print box).
- Own key (Settings > Your AI): Pro only. Everyone else uses Coe's key from the Worker.
- Pro: only from paying (or `PRO_EMAILS`). Stripe tells the Worker, the Worker saves it, the site reads it.
- "Wrong? Redo" is free (no tokens) up to 3 a day on Free and 10 on Pro, and is refused when the tokens have run out.
- Past chats: on the device by default. Signed in: also saved in the account, so they follow you.

## If a key leaks
Delete it where it came from (OpenAI, Stripe or Supabase), make a new one, and update the Cloudflare secret.
