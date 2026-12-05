# Interview Prep Hub

Practice for senior .NET full-stack interviews. The bank covers C# / ASP.NET Core, React, Angular, system design, microservices, SQL Server, messaging, Azure and AWS, security, and AI engineering (MCP, agents, RAG, Code Mode).

Every question has a spoken model answer, a deeper explanation, follow-ups, and a difficulty. Scenarios include how you would clarify, hypothesize, diagnose, fix, and prevent the issue. A collection called **Asked in real interviews** holds questions from a real senior-round interview plus close variants.

Live site: [https://dpradeep42.github.io/interview-prep-hub/](https://dpradeep42.github.io/interview-prep-hub/)

The bank has **695** questions: .NET 100, React 92, Angular 92, system design 50, microservices 55, databases 50, messaging 42, cloud and DevOps 46, security 42, AI engineering 64, and 62 in the real-interview collection (32 of them asked directly). Difficulty mix: 118 beginner, 220 intermediate, 224 advanced, 133 expert. `npm run verify` reprints these counts.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173/interview-prep-hub/](http://localhost:5173/interview-prep-hub/). Routing is hash-based (`/#/topics/dotnet`), so deep links work on GitHub Pages. `404.html` is also copied from `index.html` at build time.

Guest mode is the default. Ratings, notes, bookmarks, streaks, and mock history stay in `localStorage` until you sign in. If the Firebase variables below are empty, sign-in stays off and guest mode still works.

```bash
npm test          # merge, spaced-repetition, and search tests
npm run verify    # question counts and schema
npm run build     # verify, typecheck, and production build
npm run preview   # serve the production build
```

Copy `.env.example` to `.env.local` and fill in the Firebase web config when you want Google and GitHub sign-in locally. Restart `npm run dev` after changing it.

## Features

- Browse by topic, difficulty, type, and tag. Full-text search. Shuffle practice.
- Practice view: think, reveal the spoken answer, then self-rate Knew it / Partly / Didn't know.
- Review queue: missed and partial answers stay until you mark them Knew it. Knew-it cards return when their interval is due.
- Bookmarks and private notes on each question.
- Timed mock interview with a summary.
- Progress by topic and difficulty, streak, and recent mocks.
- Light and dark theme.
- Optional Firebase Authentication (Google and GitHub) and Cloud Firestore sync. The first successful sign-in merges this browser's guest progress into the account. Later sign-ins merge by newest update. A different account on the same browser does not inherit the previous guest data after that merge.

## Question schema

Questions are JSON arrays in `src/data/topics/`. Any `*.json` file in that folder is loaded. Keep ids stable: progress is stored by id.

| Field | Required | Notes |
| --- | --- | --- |
| `id` | yes | Unique, never reuse or change once shipped. Example: `dotnet-042`. |
| `topicId` | yes | `dotnet`, `react`, `angular`, `system-design`, `microservices`, `databases`, `messaging`, `cloud-devops`, `security`, `ai`, or `interviews`. |
| `title` | yes | Short label, 8–110 characters. |
| `prompt` | yes | The question as an interviewer would ask it. |
| `difficulty` | yes | `beginner`, `intermediate`, `advanced`, or `expert`. |
| `type` | yes | `conceptual`, `coding`, or `scenario`. |
| `tags` | yes | 2–8 tags matching `^[a-z0-9]+(-[a-z0-9]+)*$`. |
| `spokenAnswer` | yes | What to say out loud. At least 280 characters. |
| `explanation` | yes | Deeper write-up, at least 650 characters. Scenarios must include the labels `Clarify:`, `Hypotheses:`, `Diagnostics:`, `Fix:`, and `Prevention:`. Coding questions must include `Output:`, `Bug:`, or `Approach:`. |
| `code` | coding only | Snippet, at least 30 characters. Use a real newline character inside the JSON string (`\n`). |
| `codeLanguage` | with `code` | `csharp`, `typescript`, `tsx`, `javascript`, `sql`, `json`, `bash`, `text`, `yaml`, `http`, `xml`, or `css`. |
| `followUps` | yes | 3 or 4 items. Each item is `Question — short answer` using an em dash (` — `). |
| `realInterview` | no | `true` when an interviewer actually asked it. |
| `askedOn` | no | For example `3 Dec 2026` or `Earlier interviews`. |
| `order` | no | Sort order inside the real-interview collection. |

`npm run verify` prints counts and fails the build if a question breaks this schema.

### Add a question

1. Open the topic file, or add `src/data/topics/my-topic-extra.json` as an array with the same `topicId`.
2. Append an object with a new id.
3. Run `npm run verify`.
4. For a scenario, name the tools you would actually open (dotnet-counters, dotnet-trace, App Insights, Query Store, React Profiler, Angular DevTools, and so on).

Paragraphs in `spokenAnswer` and `explanation` are separated by a blank line. A line that starts with `- ` becomes a bullet. `**bold**` and `` `code` `` work inside a paragraph.

## Firebase setup

Do these in order. Guest mode works before any of this. Sign-in works on the live site only after the GitHub Actions build runs with the six config values below.

1. Open [Firebase console](https://console.firebase.google.com/) and create a project (for example `interview-prep-hub`).
2. Go to **Build → Authentication → Get started → Sign-in method**.
3. Enable **Google**. Set a public-facing support email and save.
4. Enable **GitHub**. Firebase shows a callback URL. It is `https://YOUR_PROJECT_ID.firebaseapp.com/__/auth/handler`. Leave this tab open.
5. In GitHub, open **Settings → Developer settings → OAuth Apps → New OAuth App** ([github.com/settings/developers](https://github.com/settings/developers)).
   - Application name: `Interview Prep Hub`
   - Homepage URL: `https://dpradeep42.github.io/interview-prep-hub/`
   - Authorization callback URL: `https://YOUR_PROJECT_ID.firebaseapp.com/__/auth/handler`
6. Create the OAuth app, copy the **Client ID**, generate a **Client secret**, and paste both into the Firebase GitHub provider. Save.
7. In Firebase Authentication, open **Settings → Authorized domains** and add `dpradeep42.github.io`. `localhost` is already there for local development.
8. Go to **Build → Firestore Database → Create database**. Start in **production mode**. Pick a region close to you (for example `us-central1` or `nam5`).
9. Open the Firestore **Rules** tab, replace the rules with the contents of [`firestore.rules`](firestore.rules) in this repo, and click **Publish**. The rules let a signed-in user read and write only `users/{their uid}` and `users/{their uid}/items/{questionId}`.
   - Or from this repo, after `npx firebase-tools login` and `npx firebase-tools use YOUR_PROJECT_ID`: `npx firebase-tools deploy --only firestore:rules`
10. In **Project settings → General → Your apps**, add a **Web** app. Copy the config object.
11. In the GitHub repo **Settings → Secrets and variables → Actions**, add these as repository **secrets** (the same names also work as repository **variables**; if both are set, the secret wins):

| Name | Firebase config field |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

12. Run the **Deploy GitHub Pages** workflow (or push to `main`). The workflow file is [`.github/workflows/pages.yml`](.github/workflows/pages.yml). It builds with `actions/setup-node`, uploads `dist` with `actions/upload-pages-artifact`, and deploys with `actions/deploy-pages`. Pages must use **GitHub Actions** as the source, which is already how this repo is configured.
13. For local sign-in, put the same six values in `.env.local` and restart Vite.

The web config is public by design (it ships in the browser bundle). It does not grant access to other users' data. Firestore rules do that. Do not put the GitHub OAuth client secret or a Firebase Admin private key in `VITE_` variables or in the repo.

If sign-in fails with `auth/unauthorized-domain`, the domain in step 7 is missing. If Firestore writes fail with `permission-denied`, the rules in step 9 are not published. If GitHub returns a redirect mismatch, the callback URL in step 5 must match Firebase exactly, including `__/auth/handler`.

## Deploy

Pushes to `main` build and deploy to GitHub Pages. Pull requests build and test only. The site base path is `/interview-prep-hub/`.

## Project layout

- `src/data/topics/` — question JSON
- `src/data/catalog.ts` — topic names and blurbs
- `src/lib/` — search, spaced repetition, progress merge
- `src/context/` — theme, auth, questions, progress
- `firestore.rules` — owner-only Firestore rules
- `.github/workflows/pages.yml` — Pages deploy
