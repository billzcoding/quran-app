# Feature notes — caching AI results & scholar live sessions

Answers to the two "how would we do this?" questions, plus a note on followers privacy.

## 1. Stop calling Gemini for everything — cache results in our own database

You already do this for **translations**: they live in the `translations` table and the
reader/Learn screen read them straight from Supabase. No API call. Good.

The two things that still hit Gemini every time are **Learn (word-by-word)** and **Topic
Study**. Both are perfect for caching, because the same ayah or the same topic always
produces the same lesson. The pattern is a **read-through cache**:

> When a request comes in → look in our DB first. If we have it, return it instantly
> (zero API cost). If we don't, call Gemini once, **save the result**, then return it.
> The second person who asks the same thing gets the cached copy.

Concretely, add two small tables:

```sql
-- Word-by-word lessons, one per ayah (never changes).
create table if not exists ayah_lessons (
  ayah_id    integer primary key references ayahs(id),
  words      jsonb not null,
  summary    text,
  created_at timestamptz default now()
);

-- Topic / life-situation studies, keyed by the normalized query text.
create table if not exists topic_studies (
  query_key  text primary key,          -- lowercased, trimmed query
  payload    jsonb not null,            -- { title, overview, verses, lessons }
  hits       integer default 1,         -- how often it's been requested (for "popular topics")
  created_at timestamptz default now()
);
```

Then in the Vercel endpoints (`/api/learn`, `/api/study`) — which already have a
service-role Supabase client — wrap the Gemini call:

1. Compute the key (ayah_id for learn; `query.trim().toLowerCase()` for study).
2. `select` from the cache table. **Hit → return it, skip Gemini.**
3. **Miss →** call Gemini as today, `upsert` the result into the cache, return it.
4. On a hit for topics, also `hits = hits + 1` so you can later show a "Most searched
   topics" row on the Explore screen, sourced entirely from the DB.

Benefits: repeated lessons/topics become **instant and free**, you stay well under the
free quota, and it keeps working even if the API is rate-limited (you serve the cached
copy). Since you only have a handful of topics today, you can **pre-warm** the cache by
running each one once — after that, users never trigger an API call for them.

*(Optional later: add a `created_at` check to regenerate anything older than N months.)*

## 2. Live sessions — scholars go live, only their followers get notified

This is very achievable. Split it into the **signalling** (who's live + notifications),
which we build ourselves, and the **video**, which we hand to a specialist service.

**a) Data + notifications (build ourselves):**

```sql
create table if not exists live_sessions (
  id         uuid primary key default gen_random_uuid(),
  scholar_id uuid not null references auth.users(id),
  title      text,
  room       text not null,              -- video room name / URL (see below)
  status     text not null default 'live',  -- 'live' | 'ended'
  started_at timestamptz default now(),
  ended_at   timestamptz
);
```

When a scholar taps **"Go live"**, insert a row. A Postgres function then fans out a
notification to **only their accepted followers**:

```sql
insert into notifications (user_id, actor_id, type)
select f.follower_id, new.scholar_id, 'live'
from follows f
where f.following_id = new.scholar_id and f.status = 'accepted';
```

You already have the notifications table, the realtime unread badge, and follows — so
followers instantly see a "🔴 [Scholar] is live" notification, and non-followers see
nothing. Add a **"Live now" rail** at the top of the Feed that lists `live_sessions`
where `status = 'live'` and the viewer follows the scholar; tapping opens the session.
(For alerts when the app is closed, add Expo push notifications later — same trigger.)

**b) The actual video (use a service, don't build streaming):**

- **For a demo / cheapest:** **Jitsi Meet** — free, no account, embeddable. Store a room
  name in `live_sessions.room` and open `https://meet.jit.si/<room>` in a WebView/iframe.
  Zero infrastructure, works today.
- **For production:** **LiveKit**, **Daily**, **100ms**, or **Agora** — proper broadcast
  (one scholar streaming to many viewers), with generous free tiers. They give you a room
  URL/token you store in `room`; embed their web SDK. This is the Instagram-Live-style
  one-to-many experience.

Recommendation: ship it with **Jitsi** to prove the flow (go live → followers notified →
they join), then swap the `room` for LiveKit when you want real one-to-many scale. The
notification/permission logic we build stays identical either way.

## 3. Followers list privacy (already correct)

Right now other people only see your **follower/following counts**, never the list of who
follows you. That already matches "only the user can see their own followers list." If we
later add a tap-through followers list, we'll gate it so the list screen only opens for the
profile owner (others keep seeing counts only).
