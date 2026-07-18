# Qur'an Chat — Extended Roadmap (Phases 6+)

The MVP (Phases 0–5) is done: onboarding, RAG chat, reader, prayer times + qibla,
finder, prophets, quiz. This document is the menu for the remaining 2.5 days —
what to add to go from "good MVP" to "hire this person immediately."

Strategy for the negotiation: **don't just match Bible Chat — beat it.** Match
its polish and content surfaces, then add Islam-specific power features it
structurally can't have. Pick a few high-impact items, not everything.

Legend: ⭐ = high impact for the demo · 🕌 = Bible Chat can't do this · ⚡ = fast to build

---

## Phase 6 — Landing / logged-out experience ⭐
A real marketing surface when the user isn't signed in (like thebiblechat.com).

- **Hero landing screen** — big Arabic wordmark, tagline, "Used by X Muslims", Get Started CTA. ⚡
- **Feature showcase** — scrollable sections: AI chat, reader, prayer times, with mock screenshots.
- **Social proof** — testimonials/review carousel.
- **FAQ accordion** — "Is it free?", "Is the AI theologically sound?", "Which translations?"
- **Footer** — About, Privacy, Terms, Contact.
- Ties into the paywall preview (Phase 10).

## Phase 7 — Content & media hub ⭐🕌
This is where your screenshots map directly to Islamic equivalents.

- **Podcast / Video hub** ⭐ — embed a YouTube playlist (your link), episode list, in-app player. Bible Chat has "The Bible Chat Podcast"; you'd have "The Qur'an Chat Podcast / Reflections." ⚡
- **Lessons / Articles** — Bible Chat has 2,566 "Bible Lessons." You'd have Qur'an lessons/tafsir articles: "Who was Prophet Musa?", "Meaning of Al-Fatiha", etc. Can be AI-generated + reviewed, stored in Supabase.
- **Verse Collections** — curated themed lists ("Ayat about hardship", "for anxiety", "for gratitude"), like Bible Chat's "1,000+ Bible Verses."
- **Top Questions** — community Q&A page: popular questions with saved answers + "asked N times" counter.
- **Daily/Weekly email digest** (optional).

## Phase 8 — Islamic power features 🕌⭐
Features Bible Chat literally cannot have — your biggest differentiator.

- **Tasbih / Dhikr counter** ⚡ — animated digital counter (SubhanAllah ×33, etc.) with haptics + saved counts.
- **99 Names of Allah (Asma ul-Husna)** ⭐ — beautiful browsable list with meaning, audio, "name of the day."
- **Duas collection** ⭐ — Hisnul Muslim-style categorized supplications (morning/evening, travel, distress) with Arabic + translation + audio.
- **Hijri calendar + Islamic events** — today's Hijri date, upcoming events (Ramadan, Eid, Ashura), countdowns.
- **Ramadan mode** 🕌⭐ — suhoor/iftar countdowns, fasting tracker, taraweeh, daily Ramadan reflection. (Seasonal wow.)
- **Full-surah continuous audio player** ⭐ — play an entire surah with a proper media player (lock-screen controls, next-ayah autoplay), not just per-ayah.
- **Hifz / memorization tracker** 🕌 — mark ayahs as "memorizing/memorized", spaced-repetition review.
- **Tajweed & word-by-word** — colored tajweed rules, tap-a-word for meaning + root.
- **Qibla live compass** — use the magnetometer so the needle rotates in real time as you turn (native).
- **Zakat calculator** ⚡ — simple, useful utility.
- **Mosque / halal finder** — nearby mosques (maps).

## Phase 9 — Engagement & retention ⭐
The mechanics that make Bible Chat sticky.

- **Streaks** ⚡ — daily reading/dhikr streak with a flame counter + calendar.
- **Push notifications** — daily ayah, prayer reminders, streak nudges (`expo-notifications`).
- **Home-screen widget** — ayah of the day on the lock/home screen.
- **Share-as-image** ⭐⚡ — turn any ayah into a gorgeous shareable image card (huge for organic growth).
- **Achievements / badges** — gamified milestones.
- **Reading plans / challenges** — "30 days of Juz Amma", "7 days of gratitude."
- **Journal** — reflections + saved duas (schema already exists).

## Phase 10 — Monetization & growth
Shows you understand the business, not just the code.

- **Paywall + Premium** (RevenueCat) — 7-day trial → weekly/monthly/yearly, like Bible Chat. Gate: unlimited chat, extra reciters, offline.
- **Offers screen**, referral program, analytics (PostHog), A/B onboarding.

## Phase 11 — Front-end overhaul & platform ⭐⭐
You asked for this specifically — a top-to-bottom visual upgrade (details below).

- Whole-app polish, custom fonts, animated tab bar, skeleton loaders, empty-state illustrations, micro-interactions, light mode, Arabic RTL, offline cache, App Store assets.

---

## Front-end overhaul — concrete upgrades
Keeping your emerald + gold theme, but leveling up the craft:

1. **Typography** — install Amiri (mushaf) + a premium UI font (e.g. Plus Jakarta / Inter). Bigger, more confident headings.
2. **Animated tab bar** — custom bar with a moving active pill + icon bounce (not the default).
3. **Richer Home** — greeting with the user's name, streak flame, a hero ayah card with subtle animated gradient, horizontal "quick actions" row (Chat, Tasbih, Duas, Qibla).
4. **Skeleton loaders** everywhere instead of spinners — feels 2× faster.
5. **Empty-state illustrations** — custom SVG art for empty chat/bookmarks/finder.
6. **Verse share cards** — a designed, exportable image for any ayah.
7. **Micro-interactions** — press scales, haptics, spring transitions, list stagger.
8. **Glass / depth** — subtle blur headers (`expo-blur`), layered shadows, gradient borders.
9. **Reader upgrade** — continuous mushaf-style layout, tajweed colors, sticky play bar.
10. **Chat upgrade** — typing shimmer, message actions (copy, share, save), inline verse previews on citations.
11. **Onboarding upgrade** — full-bleed imagery, smoother step transitions, a real "building your plan" progress sequence.
12. **Light mode** + polished dark mode, consistent tokens.
13. **App icon + splash** — a proper brand mark.

---

## Recommended 2.5-day plan (my pick)
To maximize "wow per hour" for the demo:

- **Day 1:** Front-end overhaul (Phase 11 core) + animated tab bar + Home redesign + share-as-image.
- **Day 2:** Landing page (Phase 6) + Podcast/Video hub (Phase 7) + Duas + Tasbih + 99 Names (Phase 8 quick wins).
- **Day 0.5:** Streaks + polish + record the Loom.

This gives you: a beautiful app, a marketing landing page, a media hub (matching Bible Chat), and 3–4 Islam-specific features Bible Chat can't touch — a very strong story.
