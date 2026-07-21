# Qur'an Chat — Demo Walkthrough Script

*Suggested length: 6–9 minutes. Text in **[brackets]** is a stage direction (what to click / show). Everything else is what to say. Speak slowly and let each screen breathe.*

---

## 0. Open (15 sec)

> "Hi — I'm Ume. Over the last while I built **Qur'an Chat**, an AI-powered Islamic companion app. The idea started from Bible Chat, but I rebuilt it from the ground up around the Qur'an, with a focus on getting two things right: **answers you can trust**, and an interface that actually feels beautiful to use. Let me walk you through how I built it, and then show it live."

---

## 1. The tech stack (45 sec)

> "First, the stack — I stayed strictly within a modern, production-grade setup:
>
> - **React Native with Expo** for the app itself, so a single codebase runs on iOS, Android, and the web. What you'll see today is the live web build, but it's the exact same app that installs on a phone.
> - **Supabase** as the backend — Postgres for data, built-in Auth, row-level security so users only touch their own data, real-time channels for live messaging, and **pgvector** to store the Qur'an as embeddings for AI search.
> - **Vercel serverless functions** for the AI layer — that's what keeps the app fast and the API keys off the device.
> - And **Google's Gemini models** for generation and embeddings.
>
> The important piece is how those connect: every verse of the Qur'an is embedded as a vector, so when you ask a question, the app **retrieves the actual relevant ayahs first, then answers from them** — with citations. That's retrieval-augmented generation, and for religious content it's the difference between a trustworthy tool and one that makes things up."

---

## 2. How I shaped it — gathering and filtering ideas (45 sec)

> "Before writing code, I studied what Bible Chat and the best Islamic apps do, and listed every feature they offer. Then I deliberately **filtered** that list — because more features isn't the goal, the *right* ones are:
>
> - I cut a **Zakat calculator** — financial calculations are a liability and pull focus away from what this app is really for: learning and connection.
> - I removed a redundant 'Themes' section that just duplicated the topic-study feature.
> - I made a hard rule that the AI would **never answer from nothing** — every response is grounded in real verses with references, so it can't hallucinate rulings.
> - And I added things Bible Chat doesn't have but a Muslim audience genuinely needs — prayer times, Qibla, a Tasbih counter, the 99 Names, a Hifz (memorization) tracker, and word-by-word Arabic learning.
>
> The vision is simple: **one calm, beautiful place** to ask, read, worship, and connect — where a curious beginner and a knowledgeable scholar can both feel at home. That's what makes it good: it's grounded, it's complete, and it respects the subject matter."

---

## 3. Live demo (the main event)

*Say: "Okay — let me show you the app itself, in the order a real user would experience it."*

### 3a. Landing page (30 sec)
**[Open the landing page — scroll slowly through the pre-login sections]**
> "This is the landing experience — everything here is accessible **before you even sign in**. There's an About section, common questions, featured verses, short lessons, and a podcast area. The design language is intentional: deep emerald, warm gold, subtle Islamic geometry and animation. First impressions matter, so I made sure someone lands here and immediately feels this is something premium."

### 3b. Home (30 sec)
**[Sign in / go to Home. Point out the hero, then the quick-action row, then the icons top-right]**
> "Once you're in, this is Home. A warm greeting, the verse of the day, and a row of **quick actions** — Ask AI, Topics, Guidance, Read, Prayer, Tasbih, Du'as and more — so any core action is one tap away. And up here in the top-right corner is the whole **community layer**: notifications, messages, the feed, and find-people. Let me start there."

### 3c. Community — Feed / posts (40 sec)
**[Open the Feed. Scroll through posts, show a like, tap into a post, add a comment, show the follow button]**
> "This is the community feed. Scholars, students and learners post reflections, verses, and questions — you can **like**, **comment**, **repost**, and **share**. Every post has a **follow button** right on it, and you can tap anyone's name or photo to open their profile. This whole feed is seeded with a real community so it feels alive from day one."

### 3d. Community — Chats / DMs (30 sec)
**[Open Messages → a conversation. Show the input bar, the photo button, the voice-note mic]**
> "Messaging is built to feel like the apps people already use every day. You've got a proper chat thread with a separate send button, you can attach **photos**, record **voice notes**, and edit or delete your messages. A student can message a scholar directly and get guidance."

### 3e. Community — Notifications & Find people (25 sec)
**[Open Notifications, then Find people / directory]**
> "Notifications keep you in the loop — new followers, likes, comments, follow requests. And **Find People** is the directory: you can filter by scholars, students and learners, see where they're based and what they specialize in, and follow or send a connection request. Accounts can be public or private, so privacy is respected."

### 3f. Chatbot (45 sec)
**[Open the AI chat. Ask a real question, e.g. "What does the Qur'an say about patience?" Let it stream. Point out the cited verses. Then tap the mic / speaker]**
> "Now the heart of the app — the chatbot. I'll ask something real… **[ask your question]**. Notice it doesn't just give an opinion — it pulls the **actual verses**, cites them, and explains. Everything traces back to the text. And it's not just typing: you can **speak** your question, and have the answer **read back** to you. That makes it accessible for people who are driving, or who simply learn better by listening."

### 3g. Read the Qur'an (35 sec)
**[Open the reader. Show a surah, play the audio, switch the player mode]**
> "This is the reader. Clean Arabic, transliteration and translation, verse by verse. There's a **full-surah audio player** with two modes — recitation only, or recitation with translation after each verse — so you can read along, or just listen and reflect. Audio is a core part of how the Qur'an is experienced, so I made it first-class, not an afterthought."

### 3h. Explore — everything else (60 sec)
**[Open Explore. Move through each cluster as you name it]**
> "The Explore tab is where the depth lives. I'll group it:
>
> - **Understand the Qur'an** — this is my favorite part. **Learn Arabic** breaks a verse down word by word so you understand the original language. **Topic Study** and **Guidance for Life** let you explore a theme with real references. And the **Ayah Finder** helps you find the verse you half-remember.
> - **Worship tools** — a **Tasbih** dhikr counter, the **99 Names of Allah**, a **Du'as** collection, a **Hifz memorization tracker** with self-tests, the **Islamic (Hijri) calendar**, and a **nearby-mosque finder** — which I built to work without any paid map API.
> - And there are extras like Islamic videos, stories of the prophets, and trivia.
>
> The goal here was breadth *with* focus — a genuinely complete companion, not a pile of features."

### 3i. Settings (20 sec)
**[Open Settings / Profile preferences]**
> "And finally, settings — you can pick your **translation and reciter**, set **reminders**, manage **bookmarks and your journal**, review the **community guidelines**, and manage your account. Small touches, but they're what make it feel finished."

---

## 4. Close (20 sec)

> "So that's Qur'an Chat: grounded AI you can trust, a beautiful reader with audio, a full set of worship tools, and a living community — all on one modern stack that ships to phone and web from a single codebase. I've focused on doing the important things really well, and there's a clear runway for more — like live scholar-to-student video sessions. Thanks for watching — I'd love your feedback."

---

### Quick tips for recording
- **Rehearse the chatbot question once** so the answer streams cleanly on camera.
- Have the **seeded demo accounts** logged in beforehand so the feed and messages look full.
- Keep the cursor moving deliberately — pause on each screen for a beat before talking.
- If a screen loads slowly, keep narrating the *why* rather than going silent.
- Total: aim for **7 minutes**. If you need a 3-minute cut, keep sections 1, 3f (chatbot), 3g (reader), 3c (feed), and 4.

---
---

# Appendix — How I built Qur'an Chat, start to finish (technical deep-dive)

*This is the detailed engineering story behind the app — how it was built from an empty folder to a working, AI-grounded product. Use it to answer "how did you actually build this?" or as a script for a longer technical walkthrough. It's written so you can read it and explain it in your own words.*

## Step 0 — Scoping before code

I started by breaking Bible Chat down into its full feature set, then mapped each feature to a Qur'an equivalent and decided what to keep, cut, or add. Out of that I wrote a phased roadmap so I was never building blind — every phase had a clear deliverable (auth, reader, chat, worship tools, community, and so on). I locked the tech stack up front: **React Native + Expo** (one codebase for iOS, Android, and web), **Supabase** (database, auth, storage, realtime), and **Vercel serverless** for the AI layer, with **Google Gemini** as the model provider.

## Step 1 — Repo structure and environments

The project is organised as four cooperating parts in one repo:

- **`mobile/`** — the Expo app (everything the user sees).
- **`server/`** — Vercel serverless functions (the AI endpoints; keeps API keys off the device).
- **`scripts/`** — one-time data pipeline that loads the Qur'an and builds the embeddings.
- **`supabase/`** — the database schema and migrations (SQL).

Secrets live in `.env` files, never in the app bundle. Anything the app is allowed to see is prefixed `EXPO_PUBLIC_`; the powerful keys (service-role, Gemini) only ever exist server-side.

## Step 2 — The database (Supabase / Postgres)

I designed the schema first because everything else depends on it. It splits cleanly into two groups:

- **Content tables** (public, read-only): `surahs`, `ayahs` (Arabic Uthmani text + transliteration), `translations`, `tafsir`, `reciters`, `audio`, plus curated `themes` and `figures`.
- **User tables** (private, owner-only): `profiles`, `chats`, `messages`, `bookmarks`, `highlights`, `journal`.

Two things make this production-grade rather than a toy:

1. **Row-Level Security (RLS).** Every user table has a policy like `auth.uid() = user_id`, so at the database level a user can only ever read or write their own rows — even if the app had a bug, the data is protected. Content tables are public-read; writes only happen with the service-role key during seeding.
2. **`pgvector`.** I enabled the `vector` extension so Postgres itself can store embeddings and do similarity search — this is what powers the AI. I also enabled `pg_trgm` for fuzzy text search in the Ayah Finder.

A database trigger (`handle_new_user`) auto-creates a profile row the moment someone signs up, so the app never has to worry about a missing profile.

## Step 3 — Loading the Qur'an (the seed script)

The Qur'an content itself comes from the free **Al Quran Cloud API**. My `seed.ts` script pulls four "editions" in parallel — the Uthmani Arabic, an English translation (Sahih International), an English transliteration, and a reciter's per-ayah audio (Mishary Alafasy) — and writes them into Supabase:

- 114 surahs, **6,236 ayat**, the full translation, and thousands of audio-clip URLs.
- Everything is written with **idempotent upserts in batches**, so the script is safe to re-run and won't create duplicates.

After this step, the database holds the entire Qur'an — text, translation, transliteration, and audio — but it still can't *understand* a question. That's the next step.

## Step 4 — Turning the Qur'an into vector embeddings (the core idea)

This is the part that makes the chatbot trustworthy, so it's worth explaining plainly.

**The problem:** if you just send a user's question to an AI model, it answers from memory and can invent verses or misquote them. For religious content that's unacceptable. I wanted every answer anchored to the *actual* text.

**The solution — embeddings.** An embedding is a list of numbers (a "vector") that captures the *meaning* of a piece of text. Texts with similar meaning end up as vectors that sit close together in space. So if I convert every ayah into a vector, I can later take a question, convert it into a vector too, and mathematically find the ayat whose meaning is closest to the question — regardless of exact wording.

**How I did it:** my `embeddings.ts` script walks through every ayah that doesn't yet have an embedding, sends its text to a **Google Gemini embedding model**, and gets back a **3,072-dimension vector**. That vector is stored directly on the `ayahs.embedding` column (type `vector(3072)`, thanks to pgvector). To respect the free-tier rate limits I process them in batches with a short delay between calls, print progress, and — because the script only picks up rows where `embedding is null` — I can stop and resume any time until all 6,236 ayat are embedded.

One important invariant I had to get right: **the question and the ayat must be embedded with the same model and the same dimensions**, otherwise the vectors aren't comparable and the search returns garbage. So the embed model is a shared config value used by both the seed script and the live chat endpoint.

## Step 5 — The retrieval function (vector search in SQL)

With every ayah embedded, I wrote a Postgres function, **`match_ayahs`**, that does the actual search. You hand it a query vector and it returns the top matches:

```sql
select a.id, a.surah_id, a.number_in_surah,
       a.text_uthmani as arabic,
       (select t.text from translations t where t.ayah_id = a.id limit 1) as translation,
       1 - (a.embedding <=> query_embedding) as similarity
from ayahs a
where a.embedding is not null
order by a.embedding <=> query_embedding   -- <=> is cosine distance
limit match_count;                          -- default 6
```

The `<=>` operator is pgvector's **cosine distance** — smaller means "closer in meaning." Ordering by it and taking the top 6 gives the most relevant ayat, with their Arabic *and* English, ready to feed the model. (Detail I can speak to if asked: pgvector's fast indexes cap at 2,000 dimensions, so a 3,072-dim column can't be indexed — but at MVP scale a sequential scan is instant. To scale to millions of rows you'd truncate the vectors to 1,536 dims and add an index. I documented that trade-off in the migration.)

## Step 6 — The AI backend (RAG, on Vercel)

The chatbot lives in `server/api/chat.ts` as a serverless function. When the app sends a question, it runs a four-step **Retrieval-Augmented Generation (RAG)** pipeline:

1. **Embed the question** with the same Gemini embedding model (3,072 dims).
2. **Retrieve** the closest ayat by calling `match_ayahs` in Supabase.
3. **Compose a grounded prompt** — a safety-constrained system prompt (stay respectful, don't issue fatwas, cite the verses) plus the retrieved ayat as context, plus the conversation history.
4. **Stream** Gemini's answer back to the app token-by-token, so the reply appears live instead of after a long pause.

I used `gemini-2.5-flash-lite` for generation deliberately — it has by far the largest free-tier daily quota (~1,000 requests/day vs ~20 for the newest model), which matters for a demo people will actually poke at. There are sibling endpoints built the same way: `/api/learn` (word-by-word Arabic breakdown) and `/api/study` (topic study with references), both returning structured JSON that the app renders. The keys never touch the device — the app only ever talks to my Vercel URL.

## Step 7 — The app itself (Expo)

The front end is an Expo app using **expo-router** for file-based navigation (each screen is a file), **NativeWind** (Tailwind for React Native) plus a hand-built **design-token system** for the emerald-and-gold visual identity, and **Zustand / React Query** for state and data fetching. I built a reusable component layer — headers, cards, buttons, skeleton loaders, and custom Islamic vector art (crescents, star-fields, geometric patterns) — so every screen feels part of one deliberate design rather than a default template.

Auth is Supabase email/password with a polished onboarding flow that also captures the user's role (learner / student / scholar) and preferences, writing them to the profile without ever clobbering existing values on re-login.

## Step 8 — Building the features, phase by phase

With the foundation in place I built outward in phases, each a self-contained feature:

- **Reader + audio** — the Qur'an reader and a full-surah player with two modes (recitation only, or recitation followed by translation).
- **Chat UI** — the conversation screen that consumes the streaming RAG endpoint and renders answers with their citations.
- **Worship tools** — Tasbih counter, 99 Names of Allah, Du'as, a Hifz (memorisation) tracker with self-tests, the Hijri calendar, prayer times + Qibla compass (computed locally, no paid API), and a nearby-mosque finder built on the free OpenStreetMap Overpass API.
- **Understanding tools** — Learn Arabic (word-by-word), Topic Study, Guidance for Life, and the Ayah Finder.
- **Voice** — speech-to-text so you can *ask* the chatbot by voice, and text-to-speech so it can read answers aloud.

## Step 9 — The community layer (realtime + social)

The most involved phase. I added new tables and RLS for **roles, follows (with public/private accounts and pending requests), direct messages, posts, likes, comments, and notifications**, plus a Supabase **Storage** bucket for photos, voice notes, and video. Direct messages use **Supabase Realtime** channels so a new message appears instantly without refreshing. The feed supports posts with media, verse-sharing, reposts, likes, comments, follow-from-post, and an Instagram-style DM composer with photo and voice-note attachments. Finally I wrote an admin **seed script** that creates ten realistic demo users with posts, follows, and conversations, so the community feels alive the moment you open it.

## Step 10 — Shipping it

For distribution I configured the Expo **web export** as a single-page app, added a **PWA manifest, service worker, and app icon** so the same link both runs in a browser *and* installs to a phone/desktop home screen, and set up **Vercel** to build and host it — always-on, behind one shareable URL. The AI backend is its own always-on Vercel project.

## Problems I solved along the way (good interview material)

- **A native build error** from a styling library assuming a newer animation engine — fixed by inlining its Babel transform and dropping the incompatible plugin.
- **AI model quotas and retirements** — an older model was deprecated and a newer one had a tiny free quota; I switched to the highest-quota model and added friendly rate-limit messages.
- **Malformed JSON from the model** on the learn/study endpoints — added robust parsing that strips code fences and extracts the JSON object safely.
- **A realtime crash** from reusing a channel name — fixed by generating a unique channel per subscription.
- **State bugs** — a role that reset on re-login and a streak that leaked between accounts — fixed by making writes non-destructive and keying local state per user id.

## The one-paragraph version (if someone wants the whole thing in 30 seconds)

> "I loaded the entire Qur'an into a Postgres database on Supabase, then converted every one of the 6,236 verses into a 3,072-dimension embedding vector using Google's embedding model, stored with pgvector. When you ask a question, a Vercel serverless function embeds your question with the same model, uses cosine-similarity search in the database to pull the most relevant verses, and feeds those verses — with citations — into Gemini under a safety-constrained prompt, streaming the answer back. So every response is grounded in the actual text rather than invented. Around that core I built a full Expo app — reader with audio, prayer and worship tools, word-by-word Arabic learning, and a realtime community layer — all on one codebase that ships to phone and web."
